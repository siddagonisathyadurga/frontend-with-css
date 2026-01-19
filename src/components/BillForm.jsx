import React, { useState, useEffect } from "react";

function BillForm() {
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [billNo, setBillNo] = useState("");
  const [billDate, setBillDate] = useState("");

  useEffect(() => {
    fetch("http://localhost:8080/api/employees")
      .then((res) => res.json())
      .then((data) => {
        if (data && Array.isArray(data)) {
          // FILTER: Only keep employees who don't have a bill generated yet
          const filtered = data.filter(emp => emp.status !== "BILL GENERATED");
          setEmployees(filtered);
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
      // Since the main list is already filtered, we just map all of them
      const allAvailable = employees.map(emp => emp.personNo);
      setSelectedEmployees(allAvailable);
    } else {
      setSelectedEmployees([]);
    }
  };

  const handleCreateBill = () => {
    if (billNo.length < 3) {
      alert("Bill Number must be at least 3 digits.");
      return;
    }

    if (!billNo || !billDate || selectedEmployees.length === 0) {
      alert("Fill all fields and select employees");
      return;
    }

    const billRequest = {
      billNo: String(billNo),
      billDate: billDate,
      employeeIds: selectedEmployees,
    };

    fetch("http://localhost:8080/api/employees/saveBill", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(billRequest),
    }).then((res) => {
      if (res.ok) {
        alert("✅ Bill saved to Database!");
        
        const selectedDetails = employees.filter((e) =>
          selectedEmployees.includes(e.personNo)
        );

        const newBillEntry = {
          billNo,
          billDate,
          employees: selectedDetails,
          status: "Pending",
          dvNo: "",
          dvDate: "",
        };

        const existingBills = JSON.parse(localStorage.getItem("bills")) || [];
        localStorage.setItem(
          "bills",
          JSON.stringify([...existingBills, newBillEntry])
        );

        // After saving, we remove them from the UI list locally
        const remainingEmployees = employees.filter(
          emp => !selectedEmployees.includes(emp.personNo)
        );
        
        setEmployees(remainingEmployees); // This hides them immediately
        setSelectedEmployees([]);
        setBillNo("");
        setBillDate("");
        
        // Optional: If your backend updates the status to "BILL GENERATED", 
        // the reload will now work correctly because the useEffect filter will catch it.
        window.location.reload(); 
      }
    });
  };

  const thStyle = {
    border: "1px solid #dee2e6",
    padding: "12px",
    backgroundColor: "#007bff",
    textAlign: "center",
    color: "white",
  };
  const tdStyle = {
    border: "1px solid #dee2e6",
    padding: "10px",
    textAlign: "center",
  };

  return (
    <div>
      <div
        style={{
          padding: "15px",
          backgroundColor: "#e9f7ef",
          marginBottom: "20px",
          display: "flex",
          gap: "20px",
          borderRadius: "8px",
        }}
      >
        <label>
          Bill No: <input type="text" value={billNo} onChange={handleBillNoChange} style={{ padding: "5px" }} />
        </label>
        <label>
          Bill Date: <input type="date" value={billDate} onChange={(e) => setBillDate(e.target.value)} style={{ padding: "5px" }} />
        </label>

        <label style={{ marginLeft: "10px" }}>
          Bill Amount: <input type="text" readOnly value={selectedTotalAmount} style={{ padding: "5px", width: "120px", fontWeight: "bold", backgroundColor: "#f8f9fa", border: "1px solid #ced4da" }} />
        </label>

        <button
          style={{
            backgroundColor: "#28a745",
            color: "white",
            padding: "8px 15px",
            border: "none",
            borderRadius: "5px",
            cursor: selectedEmployees.length === 0 ? "not-allowed" : "pointer",
          }}
          onClick={handleCreateBill}
          disabled={selectedEmployees.length === 0}
        >
          Add Bill
        </button>
      </div>

      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "5px" }}>
                <input 
                  type="checkbox" 
                  onChange={handleSelectAll}
                  checked={selectedEmployees.length > 0 && selectedEmployees.length === employees.length}
                  style={{ cursor: "pointer" }}
                />
                <span>Select All</span>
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
          {employees.map((emp) => (
            <tr key={emp.personNo}>
              <td style={tdStyle}>
                <input
                  type="checkbox"
                  checked={selectedEmployees.includes(emp.personNo)}
                  onChange={() =>
                    setSelectedEmployees((prev) =>
                      prev.includes(emp.personNo)
                        ? prev.filter((p) => p !== emp.personNo)
                        : [...prev, emp.personNo]
                    )
                  }
                />
              </td>
              <td style={tdStyle}>{emp.personNo}</td>
              <td style={tdStyle}>{emp.name}</td>
              <td style={tdStyle}>{emp.salary}</td>
              <td style={tdStyle}>{emp.medical}</td>
              <td style={tdStyle}>{emp.insurance}</td>
              <td style={{ ...tdStyle, fontWeight: "bold", color: "#28a745" }}>
                {Number(emp.salary) + Number(emp.medical) + Number(emp.insurance)}
              </td>
            </tr>
          ))}
          {/* TOTAL ROW REMAINS SAME */}
        </tbody>
      </table>
    </div>
  );
}

export default BillForm;