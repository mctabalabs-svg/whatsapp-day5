import React, { useState } from "react";
import LeadsTable  from "./components/LeadsTable";
import DetailPanel from "./components/DetailPanel";
 
export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [updatedLead, setUpdatedLead] = useState(null);
 
  return (
    <>
      <LeadsTable
        onSelectLead={setSelectedId}
        updatedLead={updatedLead}
      />
      {selectedId && (
        <DetailPanel
          leadId={selectedId}
          onClose={() => setSelectedId(null)}
          onLeadUpdated={(lead) => setUpdatedLead(lead)}
        />
      )}
    </>
  );
}