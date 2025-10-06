import React, { useState, useEffect } from "react";
import studentsData from "./students"; // your students.js data

function App() {
  // Login states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(""); // "faculty" or "admin"
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  // Attendance & Data states
  const [students, setStudents] = useState(studentsData);
  const [department, setDepartment] = useState("CSE");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendance, setAttendance] = useState({});

  // Staff data
  const [staff, setStaff] = useState([
    { id: 1, name: "Dr. Smith", department: "CSE" },
    { id: 2, name: "Prof. Johnson", department: "ECE" },
    { id: 3, name: "Ms. Davis", department: "MECH" },
    { id: 4, name: "Mr. Lee", department: "CIVIL" },
    { id: 5, name: "Mrs. Patel", department: "IT" },
    { id: 6, name: "Mr. Kumar", department: "CSE" }
  ]);

  // New student & staff
  const [newStudent, setNewStudent] = useState({
    id: "",
    name: "",
    department: "",
    year: "",
    regNo: ""
  });
  const [newStaff, setNewStaff] = useState({
    id: "",
    name: "",
    department: ""
  });

  // UI toggles
  const [showAddStudentForm, setShowAddStudentForm] = useState(false);
  const [showAddStaffForm, setShowAddStaffForm] = useState(false);

  // Load attendance from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("attendance");
    if (saved) setAttendance(JSON.parse(saved));
  }, []);

  // Save attendance to localStorage
  useEffect(() => {
    localStorage.setItem("attendance", JSON.stringify(attendance));
  }, [attendance]);

  // --- Functions ---
  const toggleAttendance = (studentId) => {
    setAttendance(prev => ({
      ...prev,
      [date]: {
        ...prev[date],
        [studentId]: !(prev[date]?.[studentId]) ?? true
      }
    }));
  };

  const bulkMark = (present = true) => {
    const filteredStudents = students.filter(s => s.department === department);
    setAttendance(prev => ({
      ...prev,
      [date]: filteredStudents.reduce((acc, s) => {
        acc[s.id] = present;
        return acc;
      }, {})
    }));
  };

  const exportCSV = () => {
    let csv = "Student,Department,Date,Present\n";
    Object.keys(attendance).forEach(attDate => {
      Object.keys(attendance[attDate]).forEach(studentId => {
        const student = students.find(s => s.id === parseInt(studentId));
        if (student) {
          csv += `${student.name},${student.department},${attDate},${
            attendance[attDate][studentId] ? "Yes" : "No"
          }\n`;
        }
      });
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `attendance_${date}.csv`;
    a.click();
  };

  const handleAddStudent = (e) => {
    e.preventDefault();
    const id = students.length + 1;
    setStudents([...students, { ...newStudent, id }]);
    setNewStudent({ id: "", name: "", department: "", year: "", regNo: "" });
    setShowAddStudentForm(false);
  };

  const handleAddStaff = (e) => {
    e.preventDefault();
    const id = staff.length + 1;
    setStaff([...staff, { ...newStaff, id }]);
    setNewStaff({ id: "", name: "", department: "" });
    setShowAddStaffForm(false);
  };

  // Derived data
  const studentsInDept = students.filter(s => s.department === department);
  const todayAttendance = studentsInDept;
  const presentTodayCount = todayAttendance.filter(s => attendance[date]?.[s.id]).length;
  const percentToday = todayAttendance.length
    ? Math.round((presentTodayCount / todayAttendance.length) * 100)
    : 0;

  // Summary for monthly
  const summary = studentsInDept.map(student => {
    let presentCount = 0;
    let totalDays = 0;
    Object.keys(attendance).forEach(attDate => {
      if (attendance[attDate][student.id] !== undefined) {
        totalDays++;
        if (attendance[attDate][student.id]) presentCount++;
      }
    });
    const percent = totalDays ? Math.round((presentCount / totalDays) * 100) : 0;
    return { ...student, percent };
  });

  // Styles (enhanced)
  const appStyle = {
    background: "#f0f4f8",
    minHeight: "100vh",
    padding: "30px",
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    color: "#333"
  };

  const cardStyle = {
    backgroundColor: "#ffffff",
    padding: "20px",
    borderRadius: "12px",
    marginBottom: "30px",
    boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
    transition: "transform 0.2s, box-shadow 0.2s"
  };

  const buttonStyle = {
    padding: "10px 20px",
    borderRadius: "8px",
    border: "none",
    backgroundColor: "#007bff",
    color: "#fff",
    cursor: "pointer",
    fontWeight: "600",
    transition: "background-color 0.3s, transform 0.2s"
  };

  const inputStyle = {
    padding: "10px",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "16px",
    width: "100%",
    boxSizing: "border-box"
  };

  const selectStyle = {
    ...inputStyle,
    backgroundColor: "#fff"
  };

  const tableStyle = {
    width: "100%",
    borderCollapse: "collapse"
  };

  const tableHeaderStyle = {
    backgroundColor: "#007bff",
    color: "#fff"
  };

  const tableRowStyle = {
    transition: "background-color 0.2s"
  };

  // --- Render ---
  if (!isLoggedIn) {
    // Login page
    return (
      <div style={appStyle}>
        <div
          style={{
            ...cardStyle,
            maxWidth: "400px",
            margin: "60px auto",
            boxShadow: "0 8px 20px rgba(0,0,0,0.2)",
            padding: "30px"
          }}
        >
          <h1 style={{ textAlign: "center", marginBottom: "20px", color: "#007bff" }}>
            Welcome to Sona College of Technology
          </h1>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (username === "faculty" && password === "1234") {
                setRole("faculty");
                setIsLoggedIn(true);
              } else if (username === "admin" && password === "admin123") {
                setRole("admin");
                setIsLoggedIn(true);
              } else {
                alert("Invalid Credentials! Try faculty/1234 or admin/admin123");
              }
            }}
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={inputStyle}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={inputStyle}
              required
            />
            <button
              type="submit"
              style={{
                ...buttonStyle,
                backgroundColor: "#007bff",
                marginTop: "10px"
              }}
            >
              Login
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (role === "admin") {
    // Admin dashboard
    return (
      <div style={appStyle}>
        <h1 style={{ textAlign: "center", marginBottom: "30px", color: "#007bff" }}>Admin Dashboard</h1>

        {/* Department & Date Selector */}
        <div style={{ ...cardStyle, marginBottom: "40px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label style={{ fontWeight: 600 }}>Select Department:</label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                style={selectStyle}
              >
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
                <option value="IT">IT</option>
              </select>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
              <label style={{ fontWeight: 600 }}>Today’s Date:</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                style={selectStyle}
              />
            </div>
            <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
              <button
                style={buttonStyle}
                onMouseEnter={() => {}}
                onMouseLeave={() => {}}
                onClick={() => bulkMark(true)}
              >
                Mark All Present
              </button>
              <button
                style={buttonStyle}
                onMouseEnter={() => {}}
                onMouseLeave={() => {}}
                onClick={() => bulkMark(false)}
              >
                Mark All Absent
              </button>
            </div>
          </div>
        </div>

        {/* Today's Attendance */}
        <div style={{ ...cardStyle, marginBottom: "40px" }}>
          <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Today's Attendance ({department})</h2>
          <p style={{ fontSize: "18px" }}>
            Present: {presentTodayCount} / {studentsInDept.length} ({percentToday}%)
          </p>
        </div>

        {/* Staff List & Add */}
        <div style={{ ...cardStyle, marginBottom: "40px" }}>
          <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Staff in {department}</h2>
          <ul style={{ listStyle: "none", padding: 0, marginBottom: "15px" }}>
            {staff
              .filter((s) => s.department === department)
              .map((s) => (
                <li key={s.id} style={{ padding: "8px 0", borderBottom: "1px solid #eee" }}>
                  {s.name}
                </li>
              ))}
          </ul>
          <button
            style={buttonStyle}
            onClick={() => setShowAddStaffForm(true)}
          >
            + Add Staff
          </button>
        </div>

        {/* Add Staff Form */}
        {showAddStaffForm && (
          <div style={{ ...cardStyle, marginBottom: "40px" }}>
            <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Add Staff</h2>
            <form
              onSubmit={handleAddStaff}
              style={{ display: "flex", flexDirection: "column", gap: "15px" }}
            >
              <input
                type="text"
                placeholder="Name"
                value={newStaff.name}
                onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                style={inputStyle}
                required
              />
              <select
                value={newStaff.department}
                onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                style={selectStyle}
                required
              >
                <option value="">Choose Department</option>
                <option value="CSE">CSE</option>
                <option value="ECE">ECE</option>
                <option value="MECH">MECH</option>
                <option value="CIVIL">CIVIL</option>
                <option value="IT">IT</option>
              </select>
              <button
                type="submit"
                style={{
                  ...buttonStyle,
                  backgroundColor: "#28a745",
                }}
              >
                Save Staff
              </button>
            </form>
          </div>
        )}

        {/* Students List */}
        <div style={{ ...cardStyle, marginBottom: "40px" }}>
          <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Students in {department}</h2>
          <ul style={{ listStyle: "none", padding: 0, marginBottom: "15px" }}>
            {studentsInDept.map((student) => (
              <li
                key={student.id}
                style={{
                  padding: "8px 0",
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                {student.name} ({student.year})
                <button
                  style={{
                    ...buttonStyle,
                    padding: "6px 12px",
                    fontSize: "14px",
                    backgroundColor: attendance[date]?.[student.id] ? "#17a2b8" : "#6c757d"
                  }}
                  onClick={() => toggleAttendance(student.id)}
                >
                  {attendance[date]?.[student.id] ? "Present" : "Absent"}
                </button>
              </li>
            ))}
          </ul>
          <button
            style={buttonStyle}
            onClick={() => setShowAddStudentForm(true)}
          >
            + Add Student
          </button>
        </div>

        {/* Monthly Summary */}
        <div style={cardStyle}>
          <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Monthly Summary (% Present)</h2>
          <table style={tableStyle}>
            <thead style={tableHeaderStyle}>
              <tr>
                <th style={{ padding: "8px" }}>Student</th>
                <th style={{ padding: "8px" }}>% Present</th>
              </tr>
            </thead>
            <tbody>
              {summary.map((s) => (
                <tr
                  key={s.id}
                  style={{
                    ...tableRowStyle,
                    backgroundColor: "white"
                  }}
                >
                  <td style={{ padding: "8px" }}>{s.name}</td>
                  <td style={{ padding: "8px" }}>{s.percent}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Export CSV Button */}
        <div style={{ textAlign: "center", marginTop: "30px" }}>
          <button
            style={{ ...buttonStyle, fontSize: "16px" }}
            onClick={exportCSV}
          >
            Export CSV
          </button>
        </div>
      </div>
    );
  }

  // FACULTY VIEW (default)
  return (
    <div style={appStyle}>
      <h1 style={{ textAlign: "center", marginBottom: "30px", color: "#007bff" }}>College Attendance Dashboard</h1>

      {/* Department & Date */}
      <div style={{ ...cardStyle, marginBottom: "40px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "20px", flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <label style={{ fontWeight: 600 }}>Department:</label>
            <select
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              style={selectStyle}
            >
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="IT">IT</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <label style={{ fontWeight: 600 }}>Date:</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              style={selectStyle}
            />
          </div>
          <div style={{ marginLeft: "auto", display: "flex", gap: "10px" }}>
            <button
              style={buttonStyle}
              onClick={() => bulkMark(true)}
            >
              Mark All Present
            </button>
            <button
              style={buttonStyle}
              onClick={() => bulkMark(false)}
            >
              Mark All Absent
            </button>
          </div>
        </div>
      </div>

      {/* Students list */}
      <div style={{ ...cardStyle, marginBottom: "40px" }}>
        <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Students in {department}</h2>
        <ul style={{ listStyle: "none", padding: 0, marginBottom: "15px" }}>
          {studentsInDept.map((student) => (
            <li
              key={student.id}
              style={{
                padding: "8px 0",
                borderBottom: "1px solid #eee",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center"
              }}
            >
              {student.name} -{" "}
              <button
                style={{
                  ...buttonStyle,
                  padding: "6px 12px",
                  fontSize: "14px",
                  backgroundColor: attendance[date]?.[student.id] ? "#17a2b8" : "#6c757d"
                }}
                onClick={() => toggleAttendance(student.id)}
              >
                {attendance[date]?.[student.id] ? "Present" : "Absent"}
              </button>
            </li>
          ))}
        </ul>
        <button
          style={buttonStyle}
          onClick={() => setShowAddStudentForm(true)}
        >
          + Add Student
        </button>
      </div>

      {/* Add Student Form */}
      {showAddStudentForm && (
        <div style={{ ...cardStyle, marginBottom: "40px" }}>
          <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Add Student</h2>
          <form
            onSubmit={handleAddStudent}
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            <input
              type="text"
              placeholder="Name"
              value={newStudent.name}
              onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
              style={inputStyle}
              required
            />
            <select
              value={newStudent.department}
              onChange={(e) => setNewStudent({ ...newStudent, department: e.target.value })}
              style={selectStyle}
              required
            >
              <option value="">Choose Department</option>
              <option value="CSE">CSE</option>
              <option value="ECE">ECE</option>
              <option value="MECH">MECH</option>
              <option value="CIVIL">CIVIL</option>
              <option value="IT">IT</option>
            </select>
            <select
              value={newStudent.year}
              onChange={(e) => setNewStudent({ ...newStudent, year: e.target.value })}
              style={selectStyle}
              required
            >
              <option value="">Choose Year</option>
              <option value="1st">1st</option>
              <option value="2nd">2nd</option>
              <option value="3rd">3rd</option>
              <option value="4th">4th</option>
            </select>
            <input
              type="text"
              placeholder="Reg No"
              value={newStudent.regNo}
              onChange={(e) => setNewStudent({ ...newStudent, regNo: e.target.value })}
              style={inputStyle}
              required
            />
            <button
              type="submit"
              style={{
                ...buttonStyle,
                backgroundColor: "#28a745"
              }}
            >
              Save Student
            </button>
          </form>
        </div>
      )}

      {/* Summary Table */}
      <div style={{ ...cardStyle, marginBottom: "40px" }}>
        <h2 style={{ marginBottom: "15px", color: "#007bff" }}>Monthly Summary (% Present)</h2>
        <table style={tableStyle}>
          <thead style={tableHeaderStyle}>
            <tr>
              <th style={{ padding: "8px" }}>Student</th>
              <th style={{ padding: "8px" }}>% Present</th>
            </tr>
          </thead>
          <tbody>
            {summary.map((s) => (
              <tr key={s.id}>
                <td style={{ padding: "8px" }}>{s.name}</td>
                <td style={{ padding: "8px" }}>{s.percent}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Export CSV Button */}
      <div style={{ textAlign: "center", marginTop: "30px" }}>
        <button style={{ ...buttonStyle, fontSize: "16px" }} onClick={exportCSV}>
          Export CSV
        </button>
      </div>
    </div>
  );
}

export default App;