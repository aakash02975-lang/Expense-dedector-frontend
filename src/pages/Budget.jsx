import React, { useEffect, useState } from "react";
import axios from "axios";
// import "./Budget.css";
import '../components/Responsive.css'

function Budget() {
  const [budgets, setBudgets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [category, setCategory] = useState("");
  const [limit, setLimit] = useState("");
  const [month, setMonth] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = () => {
    axios.get("http://127.0.0.1:8000/api/budgets/", { headers })
      .then(res => setBudgets(res.data));
    axios.get("http://127.0.0.1:8000/api/categories/", { headers })
      .then(res => setCategories(res.data));
  };

  useEffect(() => { fetchData(); }, []);

  const addBudget = () => {
    if (!category || !limit || !month) {
      alert("Fill all fields");
      return;
    }
    axios.post("http://127.0.0.1:8000/api/budgets/", {
      category,
      limit,
      month
    }, { headers }).then(() => {
      setCategory("");
      setLimit("");
      setMonth("");
      fetchData();
    });
  };

  const selectedCatName = categories.find(c => String(c.id) === String(category))?.name || "Select Category";

  return (
    <div className="budget-page">
      <h2>Budgets</h2>

      <div className="add-box">

        {/* ✅ Custom Dropdown */}
        <div className="custom-select-wrapper">
          <div
            className={`custom-select-trigger ${dropdownOpen ? "open" : ""}`}
            onClick={() => setDropdownOpen(!dropdownOpen)}
          >
            <span>{selectedCatName}</span>
            <span className="arrow">{dropdownOpen ? "▲" : "▼"}</span>
          </div>

          {dropdownOpen && (
            <div className="custom-dropdown">
              {categories.length === 0 ? (
                <div className="dropdown-item disabled">No categories found</div>
              ) : (
                categories.map(c => (
                  <div
                    key={c.id}
                    className={`dropdown-item ${String(category) === String(c.id) ? "selected" : ""}`}
                    onClick={() => {
                      setCategory(c.id);
                      setDropdownOpen(false);
                    }}
                  >
                    {c.name}
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <input
          type="number"
          placeholder="Limit (₹)"
          value={limit}
          onChange={(e) => setLimit(e.target.value)}
        />

        <input
          type="text"
          placeholder="Month (Mar 2026)"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />

        <button onClick={addBudget}>Add Budget</button>
      </div>

      {/* LIST */}
      <div className="budget-list">
        {budgets.length === 0 ? (
          <p className="no-data">No budgets added yet</p>
        ) : (
          budgets.map((b) => (
            <div key={b.id} className="budget-card">
              <h4>{b.category_name}</h4>
              <p>₹{b.limit}</p>
              <p>{b.month}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Budget;