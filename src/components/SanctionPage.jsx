import React, { useState, useEffect } from "react";

function SanctionPage() {
  const [bills, setBills] = useState([]);
  const [selectedRows, setSelectedRows] = useState([]);
  const [inputDvNo, setInputDvNo] = useState("");
  const [inputDvDate, setInputDvDate] = useState("");

  useEffect(() => {
    const storedBills = JSON.parse(localStorage.getItem("bills")) || [];
    setBills(storedBills);
  }, []);

  const handleDvNoChange = (e) => {
    const value = e.target.value;
    const numericValue = value.replace(/[^0-9]/g, "").slice(0, 7);
    setInputDvNo(numericValue);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    if (dateString.includes("-")) {
       const parts = dateString.split("-");
       if (parts[0].length === 2) return dateString;
       return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateString;
  };

  const getAvailableRowKeys = () => {
    const keys = [];
    bills.forEach(bill => {
      bill.employees.forEach(emp => {
        if (emp.status !== "Sanctioned") {
          keys.push(`${bill.billNo}-${emp.personNo}`);
        }
      });
    });
    return keys;
  };

  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedRows(getAvailableRowKeys());
    } else {
      setSelectedRows([]);
    }
  };

  const selectedDVAmount = bills.reduce((acc, bill) => {
    const billTotal = bill.employees.reduce((empAcc, emp) => {
      const rowKey = `${bill.billNo}-${emp.personNo}`;
      if (selectedRows.includes(rowKey)) {
        return empAcc + (Number(emp.salary || 0) + Number(emp.medical || 0) + Number(emp.insurance || 0));
      }
      return empAcc;
    }, 0);
    return acc + billTotal;
  }, 0);

  const handleCreateDV = () => {
    if (!inputDvNo) { alert("Please enter DV Number"); return; }
    if (inputDvNo.length < 3) { alert("DV Number must be at least 3 digits."); return; }
    if (!inputDvDate) { alert("Please enter DV Date"); return; }

    const [year, month, day] = inputDvDate.split("-");
    const formattedDvDate = `${day}-${month}-${year}`;

    const empIds = [];
    bills.forEach(bill => {
      bill.employees.forEach(emp => {
        if (selectedRows.includes(`${bill.billNo}-${emp.personNo}`)) {
          empIds.push(emp.personNo);
        }
      });
    });

    fetch("http://localhost:8080/api/employees/saveDv", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        dvNo: inputDvNo,
        dvDate: formattedDvDate,
        employeeIds: empIds,
      }),
    }).then((res) => {
      if (res.ok) {
        alert("✅ DV Added !");
        const updatedBills = bills.map((b) => {
          const updatedEmployees = b.employees.map(emp => {
            if (selectedRows.includes(`${b.billNo}-${emp.personNo}`)) {
              return { ...emp, status: "Sanctioned", dvNo: inputDvNo, dvDate: formattedDvDate };
            }
            return emp;
          });
          return { ...b, employees: updatedEmployees };
        });
        setBills(updatedBills);
        localStorage.setItem("bills", JSON.stringify(updatedBills));
        setSelectedRows([]);
        setInputDvNo(""); 
        setInputDvDate(""); 
      }
    });
  };

  // --- STYLES ---
  const containerStyle = { padding: "40px", backgroundColor: "#fffaf0", minHeight: "100vh", fontFamily: "'Segoe UI', sans-serif" };
  const cardStyle = { backgroundColor: "#ffffff", padding: "30px", borderRadius: "16px", boxShadow: "0 10px 25px rgba(0,0,0,0.03)", marginBottom: "30px", border: "1px solid #fdf2f2" };
  const inputStyle = { padding: "12px", border: "1px solid #cbd5e1", borderRadius: "10px", width: "200px", marginTop: "5px" };
  const thStyle = { backgroundColor: "#f59e0b", color: "#ffffff", padding: "16px", textAlign: "center", fontSize: "13px", fontWeight: "600", textTransform: "uppercase" };
  const tdStyle = { padding: "15px", borderBottom: "1px solid #f1f5f9", textAlign: "center", color: "#475569", fontSize: "14px" };
  const btnStyle = { backgroundColor: selectedRows.length === 0 ? "#cbd5e1" : "#ef4444", color: "white", padding: "12px 30px", border: "none", borderRadius: "12px", cursor: selectedRows.length === 0 ? "not-allowed" : "pointer", fontWeight: "bold", fontSize: "16px" };

  const availableKeys = getAvailableRowKeys();

  return (
    <div style={containerStyle}>
      <h1 style={{ textAlign: "center", color: "#1e293b", marginBottom: "30px", fontSize: "32px", fontWeight: "800" }}>Add DV</h1>
      
      <div style={cardStyle}>
        <div style={{ display: "flex", gap: "30px", alignItems: "flex-end", flexWrap: "wrap" }}>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> DV Number <br/>
            <input type="text" value={inputDvNo} onChange={handleDvNoChange} style={inputStyle} placeholder="Enter digits" />
          </label>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> DV Date <br/>
            <input type="date" value={inputDvDate} onChange={(e) => setInputDvDate(e.target.value)} style={inputStyle} />
          </label>
          <label style={{ fontSize: "14px", fontWeight: "600", color: "#64748b" }}> DV Amount <br/>
            <input type="text" readOnly value={selectedDVAmount} style={{ ...inputStyle, backgroundColor: "#fdf2f2", fontWeight: "bold", color: "#ef4444", border: "1px dashed #f87171" }} />
          </label>
          <button style={btnStyle} onClick={handleCreateDV} disabled={selectedRows.length === 0}>Add DV</button>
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
                    checked={availableKeys.length > 0 && selectedRows.length === availableKeys.length}
                  />
                  <span style={{ fontSize: "12px" }}>Select All</span>
                </div>
              </th>
              {/* STATUS COLUMN REMOVED FROM HERE */}
              <th style={thStyle}>Person No</th>
              <th style={thStyle}>Name</th>
              <th style={thStyle}>Bill No</th>
              <th style={thStyle}>Bill Date</th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => bill.employees.map((emp, index) => {
              const rowKey = `${bill.billNo}-${emp.personNo}`;
              const isSanctioned = emp.status === "Sanctioned";
              return (
                <tr key={rowKey} style={{ backgroundColor: isSanctioned ? "#fef2f2" : (index % 2 === 0 ? "white" : "#fffbf0") }}>
                  <td style={tdStyle}>
                    <input 
                      type="checkbox" 
                      style={{ transform: "scale(1.2)" }} 
                      checked={selectedRows.includes(rowKey) || isSanctioned} 
                      disabled={isSanctioned}
                      onChange={() => setSelectedRows(prev => prev.includes(rowKey) ? prev.filter(r => r !== rowKey) : [...prev, rowKey])}
                    />
                  </td>
                  {/* STATUS CELL REMOVED FROM HERE */}
                  <td style={tdStyle}>{emp.personNo}</td>
                  <td style={{ ...tdStyle, fontWeight: "600", color: "#1e293b" }}>{emp.name}</td>
                  <td style={tdStyle}>{bill.billNo}</td>
                  <td style={tdStyle}>{formatDate(bill.billDate)}</td>
                </tr>
              );
            }))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default SanctionPage;