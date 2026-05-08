// server/index.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
require("dotenv").config();
const crypto = require("crypto");
const axios = require("axios");

const webhookRoutes = require("./routes/whatsapp");

const app = express();

// Middleware -- same as Week 10
app.use(cors());
// IMPORTANT: we need the raw request body later (Day 2) to verify Meta's
// HMAC signature. express.json's `verify` callback runs before parsing
// and lets us stash the raw bytes on req.rawBody.
app.use(
  express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf.toString("utf8");
    },
  })
);

app.use("/webhook", webhookRoutes);

// Placeholder routes for Days 3-4
app.use("/api/leads", (_req, res) =>
  res.status(501).json({ error: "Coming on Day 3" })
);
app.use("/api/stats", (_req, res) =>
  res.status(501).json({ error: "Coming on Day 3" })
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use((err, _req, res, _next) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const whatsappRoutes = require("./routes/whatsapp");
app.use("/whatsapp", whatsappRoutes);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 

function verifySignature(req, res, buf) {
  const signature = req.headers["x-hub-signature-256"];
  if (!signature) {
    throw new Error("No signature");
  }
  const expected = "sha256=" + crypto
    .createHmac("sha256", process.env.META_APP_SECRET)
    .update(buf)
    .digest("hex");
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    throw new Error("Invalid signature");
  }
}

function parseIncoming(body) {
  const entry = body.entry?.[0];
  const change = entry?.changes?.[0];
  const value = change?.value;
  const message = value?.messages?.[0];
  if (!message) return null;

  return {
    from: message.from,            // phone number
    text: message.text?.body,      // text content
    timestamp: message.timestamp,
    messageId: message.id,
  };
}

const STATES = {
  GREETING: "greeting",
  AWAITING_NAME: "awaiting_name",
  AWAITING_EMAIL: "awaiting_email",
  AWAITING_INQUIRY: "awaiting_inquiry",
  DONE: "done",
};

const sessions = new Map(); // phone -> { state, data }

function handleMessage({ from, text }) {
  let session = sessions.get(from) || { state: STATES.GREETING, data: {} };

  if (session.state === STATES.GREETING) {
    session.state = STATES.AWAITING_NAME;
    sessions.set(from, session);
    return "Karibu! What is your full name?";
  }
  if (session.state === STATES.AWAITING_NAME) {
    session.data.name = text;
    session.state = STATES.AWAITING_EMAIL;
    sessions.set(from, session);
    return `Asante ${text}. What is your email?`;
  }
  if (session.state === STATES.AWAITING_EMAIL) {
    session.data.email = text;
    session.state = STATES.AWAITING_INQUIRY;
    sessions.set(from, session);
    return "What are you interested in?";
  }
  if (session.state === STATES.AWAITING_INQUIRY) {
    session.data.inquiry = text;
    session.state = STATES.DONE;
    sessions.set(from, session);
    // TODO: persist to DB tomorrow
    return "Thank you. An agent will be in touch shortly.";
  }
  return "You are all set. Dial again any time.";
}

async function sendMessage(to, text) {
  await axios.post(
    `https://graph.facebook.com/v18.0/${process.env.META_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to,
      text: { body: text },
    },
    {
      headers: { Authorization: `Bearer ${process.env.META_ACCESS_TOKEN}` },
    }
  );
}

app.use("/whatsapp/webhook", express.json({ verify: verifySignature }));

app.get("/whatsapp/webhook", (req, res) => {
  if (req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === process.env.META_VERIFY_TOKEN) {
    console.log("Webhook verified");
    res.status(200).send(req.query["hub.challenge"]);
  } else {
    res.status(403).send("Forbidden");
  }
});
    