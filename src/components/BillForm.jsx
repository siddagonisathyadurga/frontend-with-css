import React, { useState, useEffect } from "react";

function BillForm() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [billNo, setBillNo] = useState("");
  const [billDate, setBillDate] = useState("");

  useEffect(() => {
    // 1. Get current active local bills
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    const currentlyInProcess = new Set();
    
    storedBills.forEach(bill => {
      bill.employees.forEach(emp => {
        // Only "lock" them if they are still pending in the local workflow
        if (emp.status !== "Sanctioned") {
          currentlyInProcess.add(emp.personNo);
        }
      });
    });

    // 2. Fetch from API
    fetch("http://localhost:8080/api/employees")
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data)) {
          // Show them if they are NOT in the middle of a local bill process
          const available = data.filter(emp => 
            emp.status !== "BILL GENERATED" && !currentlyInProcess.has(emp.personNo)
          );
          setEmployees(available);
        }
      })
      .catch((err) => console.error("Error fetching employees:", err));
  }, []);

  const handleBillNoChange = (e) => {
    const value = e.target.value;
    const numericValue = value.replace(/[^0-9]/g, "").slice(0, 7);
    setBillNo(numericValue);
  };

  const selectedTotalAmount = employees
    .filter((emp) => selectedEmployees.includes(emp.personNo))
    .reduce((acc, emp) => 
      acc + (Number(emp.salary || 0) + Number(emp.medical || 0) + Number(emp.insurance || 0)), 0
    );

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      const allAvailable = employees.map(emp => emp.personNo);
      setSelectedEmployees(allAvailable);
    } else {
      setSelectedEmployees([]);
    }
  };

  const handleCreateBill = () => {
    if (!billNo) { alert("Please enter Bill Number"); return; }
    if (billNo.length < 3) { alert("Bill Number must be at least 3 digits."); return; }
    if (!billDate) { alert("Please enter Bill Date"); return; }

    const [year, month, day] = billDate.split("-");
    const formattedDate = `${day}-${month}-${year}`;

    const billRequest = {
      billNo: String(billNo),
      billDate: formattedDate,
      employeeIds: selectedEmployees,
    };

    fetch("http://localhost:8080/api/employees/saveBill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(billRequest),
    }).then((res) => {
      if (res.ok) {
        alert("✅ Bill Added!");
        const selectedDetails = employees.filter((e) => selectedEmployees.includes(e.personNo));
        const newBillEntry = {
          billNo,
          billDate: formattedDate,
          employees: selectedDetails,
          status: "Pending",
          dvNo: "",
          dvDate: "",
        };
        const existingBills = JSON.parse(localStorage.getItem("bills")) || [];
        localStorage.setItem("bills", JSON.stringify([...existingBills, newBillEntry]));
        window.location.reload(); 
      }
    });
  };

  // --- STYLES (DEFINED INSIDE THE COMPONENT TO FIX THE ERRORS) ---
  const containerStyle = { 
    padding: "40px", 
    backgroundColor: "#f0f9ff", 
    minHeight: "100vh", 
    fontFamily: "'Segoe UI', Roboto, sans-serif" 
  };

  const cardStyle = { 
    backgroundColor: "#ffffff", 
    padding: "30px", 
    borderRadius: "16px", 
    boxShadow: "0 10px 25px rgba(0,0,0,0.05)", 
    marginBottom: "30px", 
    border: "1px solid #ffffff" 
  };

  const inputStyle = { 
    padding: "12px", 
    border: "1px solid #cbd5e1", 
    borderRadius: "10px", 
    outline: "none", 
    width: "200px",
    marginTop: "5px",
    fontSize: "15px"
  };

  const thStyle = { 
    backgroundColor: "#3b82f6", 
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

  const btnStyle = { 
    backgroundColor: selectedEmployees.length === 0 ? "#cbd5e1" : "#10b981", 
    color: "white", 
    padding: "12px 30px", 
    border: "none", 
    borderRadius: "12px", 
    cursor: selectedEmployees.length === 0 ? "not-allowed" : "pointer", 
    fontWeight: "bold", 
    fontSize: "16px",
    transition: "0.3s ease" 
  };

  return (
    <div style={containerStyle}>
      <h1 style={{ textAlign: "center", color: "#1e293b", marginBottom: "30px", fontSize: "32px", fontWeight: "800" }}>
        Add Bill
      </h1>

      <div style={cardStyle}>
        <div style={{ display: "flex", gap: "30px", alignItems: "flex-end", flexWrap: "wrap" }}>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> 
            Bill Number <br/>
            <input type="text" value={billNo} onChange={handleBillNoChange} style={inputStyle} placeholder="Enter digits" />
          </label>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> 
            Bill Date <br/>
            <input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> 
            Total Amount <br/>
            <input type="text" readOnly value={selectedTotalAmount} style={{ ...inputStyle, backgroundColor: "#f1f5f9", fontWeight: "bold", color: "#059669", border: "1px dashed #10b981" }} />
          </label>
          <button style={btnStyle} onClick={handleCreateBill} disabled={selectedEmployees.length === 0}>
            Add Bill
          </button>
        </div>
      </div>

      <div style={{ ...cardStyle, padding: "0", overflow: "hidden", border: "none" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", backgroundColor: "white" }}>
          <thead>
            <tr>
              <th style={thStyle}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "8px" }}>
                  <input 
                    type="checkbox" 
                    style={{ transform: "scale(1.3)" }} 
                    onChange={handleSelectAll} 
                    checked={selectedEmployees.length > 0 && selectedEmployees.length === employees.length} 
                  />
                  <span style={{ fontSize: "12px" }}>Select All</span>
                </div>
              </th>
              <th style={thStyle}>Person No</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Salary</th>
              <th style={thStyle}>Medical</th>
              <th style={thStyle}>Insurance</th>
              <th style={thStyle}>Final Amount</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((emp, index) => (
              <tr key={emp.personNo} style={{ backgroundColor: index % 2 === 0 ? "white" : "#f8fafc" }}>
                <td style={tdStyle}>
                  <input 
                    type="checkbox" 
                    style={{ transform: "scale(1.2)" }} 
                    checked={selectedEmployees.includes(emp.personNo)} 
                    onChange={() => setSelectedEmployees(prev => prev.includes(emp.personNo) ? prev.filter(p => p !== emp.personNo) : [...prev, emp.personNo])} 
                  />
                </td>
                <td style={tdStyle}>{emp.personNo}</td>
                <td style={{ ...tdStyle, fontWeight: "600", color: "#1e293b" }}>{emp.name}</td>
                <td style={tdStyle}>{emp.salary}</td>
                <td style={tdStyle}>{emp.medical}</td>
                <td style={tdStyle}>{emp.insurance}</td>
                <td style={{ ...tdStyle, fontWeight: "800", color: "#10b981" }}>
                  {Number(emp.salary) + Number(emp.medical) + Number(emp.insurance)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default BillForm;