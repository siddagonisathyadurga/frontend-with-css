import React, { useState, useEffect } from "react";

function ApprovedRecords() {
  const [bills, setBills] = useState([]);

  useEffect(() => {
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    setBills(storedBills);
  }, []);

  // --- HELPER TO ENSURE DD-MM-YYYY ---
  const formatDisplayDate = (dateString) => {
    if (!dateString) return "";
    // If it's already flipped (contains hyphens and starts with day), return it
    const parts = dateString.split("-");
    if (parts.length === 3 && parts[0].length === 4) {
      // It's YYYY-MM-DD, so flip it
      return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateString; // Already in DD-MM-YYYY or other format
  };

  const containerStyle = { 
    padding: "40px", 
    backgroundColor: "#f0fdf4", 
    minHeight: "100vh", 
    fontFamily: "'Segoe UI', Roboto, sans-serif" 
  };

  const cardStyle = { 
    backgroundColor: "#ffffff", 
    padding: "0", 
    borderRadius: "16px", 
    boxShadow: "0 10px 30px rgba(0,0,0,0.04)", 
    overflow: "hidden",
    border: "1px solid #e6eee9"
  };

  const thStyle = { 
    backgroundColor: "#10b981", 
    color: "#ffffff", 
    padding: "16px", 
    textAlign: "center", 
    fontSize: "13px", 
    fontWeight: "600",
    textTransform: "uppercase"
  };

  const tdStyle = { 
    padding: "15px", 
    borderBottom: "1px solid #f1f5f9", 
    textAlign: "center", 
    color: "#475569",
    fontSize: "14px"
  };

  return (
    <div style={containerStyle}>
      <h1 style={{ textAlign: "center", color: "#065f46", marginBottom: "30px", fontSize: "32px", fontWeight: "800" }}>
        Approved Records
      </h1>
      
      <div style={cardStyle}>
        <table style={{ width: "100%", borderCollapse: "collapse", backgroundColor: "white" }}>
          <thead>
            <tr>
              <th style={thStyle}>Person No</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>DV Number</th>
              <th style={thStyle}>DV Date</th>
              <th style={thStyle}>Bill Amount</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => 
              bill.employees
                .filter(e => e.status === "Sanctioned")
                .map((emp, index) => {
                  const billAmount = Number(emp.salary || 0) + Number(emp.medical || 0) + Number(emp.insurance || 0);
                  return (
                    <tr key={`${bill.billNo}-${emp.personNo}`} style={{ backgroundColor: index % 2 === 0 ? "white" : "#f9fdfb" }}>
                      <td style={tdStyle}>{emp.personNo}</td>
                      <td style={{ ...tdStyle, fontWeight: "600", color: "#1e293b" }}>{emp.name}</td>
                      <td style={tdStyle}>{emp.dvNo}</td>
                      {/* APPLYING THE FIX HERE */}
                      <td style={tdStyle}>{formatDisplayDate(emp.dvDate)}</td>
                      <td style={{ ...tdStyle, fontWeight: "bold", color: "#10b981" }}>
                        {billAmount}
                      </td>
                    </tr>
                  );
                })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ApprovedRecords;