import React, { useState } from "react";
import BillForm from "./components/BillForm";
import SanctionPage from "./components/SanctionPage";
import ApprovedRecords from "./components/ApprovedRecords"; // Import the new one

function App() {
  const [page, setPage] = useState("billForm");

  const buttonStyle = (isActive) => ({
    padding: "10px 20px",
    marginRight: "10px",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
    fontWeight: "bold",
    transition: "background-color 0.3s",
    backgroundColor: isActive ? "#007bff" : "#e9ecef",
    color: isActive ? "white" : "#495057",
  });

  return (
    <div style={{ padding: "40px", fontFamily: "Arial, sans-serif", maxWidth: "1200px", margin: "0 auto" }}>
      <h1 style={{ fontSize: "2.5em", marginBottom: "30px", color: "#343a40", borderBottom: "2px solid #007bff", paddingBottom: "10px" }}>
       UPDATING BILLS & DV DETAILS
      </h1>
      
      <div style={{ marginBottom: "30px" }}>
        <button onClick={() => setPage("billForm")} style={buttonStyle(page === "billForm")}>
          ADD BILL
        </button>
        <button onClick={() => setPage("billTable")} style={buttonStyle(page === "billTable")}>
          ADD DV 
        </button>
        {/* NEW BUTTON - SAME CSS */}
        <button onClick={() => setPage("approved")} style={buttonStyle(page === "approved")}>
          APPROVED RECORDS
        </button>
      </div>

      {page === "billForm" && <BillForm />}
      {page === "billTable" && <SanctionPage />}
      {page === "approved" && <ApprovedRecords />} 
    </div>
  );
}

export default App;