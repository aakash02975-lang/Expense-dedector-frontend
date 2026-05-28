import React, { useEffect, useState } from "react";
import axios from "axios";
import '../components/Responsive.css'

function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [accounts, setAccounts] = useState([]);
  const [query, setQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({
    title: "", amount: "", category: "", expense_date: "", notes: "", account: "",
  });
  const [catDropdown, setCatDropdown] = useState(false);
  const [accDropdown, setAccDropdown] = useState(false);

  const token = localStorage.getItem("access") || localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchAll = async () => {
    try {
      const [expRes, catRes, accRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/expenses/", { headers }),
        axios.get("http://127.0.0.1:8000/categories/", { headers }),
        axios.get("http://127.0.0.1:8000/accounts/", { headers }),
      ]);
      setExpenses(expRes.data);
      setCategories(catRes.data);
      setAccounts(accRes.data);
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    fetchAll();
    window.addEventListener("focus", fetchAll);
    return () => window.removeEventListener("focus", fetchAll);
  }, []);

  const filtered = expenses.filter((e) =>
    e.title?.toLowerCase().includes(query.toLowerCase()) ||
    e.category_name?.toLowerCase().includes(query.toLowerCase())
  );

  const openAdd = () => {
    setEditItem(null);
    setForm({ title: "", amount: "", category: "", expense_date: "", notes: "", account: "" });
    setCatDropdown(false); setAccDropdown(false);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      title: item.title, amount: item.amount, category: item.category,
      expense_date: item.expense_date, notes: item.notes || "", account: item.account || "",
    });
    setCatDropdown(false); setAccDropdown(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false); setEditItem(null);
    setCatDropdown(false); setAccDropdown(false);
  };

  const save = async () => {
    if (!form.title || !form.amount || !form.category || !form.expense_date || !form.account) {
      alert("Fill all fields"); return;
    }
    const data = {
      user: parseInt(userId), account: form.account, category: form.category,
      title: form.title, amount: parseFloat(form.amount),
      expense_date: form.expense_date, notes: form.notes || "",
    };
    try {
      if (editItem) {
        await axios.put(`http://127.0.0.1:8000/expenses/${editItem.id}/`, data, { headers });
      } else {
        await axios.post("http://127.0.0.1:8000/expenses/", data, { headers });
      }
      closeModal(); fetchAll();
    } catch (err) { console.error("Error:", err.response?.data); }
  };

  const deleteExpense = async (id) => {
    if (!window.confirm("Delete this expense?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/expenses/${id}/`, { headers });
      fetchAll();
    } catch (err) { console.error(err); }
  };

  const total = filtered.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const selectedCatName = categories.find((c) => String(c.id) === String(form.category))?.category_name || "Select Category";
  const selectedAccName = accounts.find((a) => String(a.id) === String(form.account))?.account_name || "Select Account";

  const EditIcon = () => (
    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );

  const DeleteIcon = () => (
    <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
        d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );

  return (
    <div className="expenses">
      <div className="expenses-header">
        <div>
          <h2>All Expenses</h2>
          <p>Manage and track your expense history</p>
        </div>
        <button className="add-btn" onClick={openAdd}>+ Add Expense</button>
      </div>

      <div className="search-bar">
        <input
          placeholder="Search expenses..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="total-badge">Total: ₹{total.toLocaleString("en-IN")}</span>
      </div>

      {/* ── DESKTOP TABLE ── */}
      <div className="table">
        {/* Table Head */}
        <div
          className="table-head"
          style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr" }}
        >
          <p>Expense</p>
          <p>Category</p>
          <p>Amount</p>
          <p>Date</p>
          <p style={{ textAlign: "right" }}>Actions</p>
        </div>

        {/* Table Rows */}
        {filtered.length === 0 ? (
          <p className="no-data">No expenses found</p>
        ) : (
          filtered.map((item) => (
            <div
              className="table-row"
              key={item.id}
              style={{ gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr" }}
            >
              <p>{item.title}</p>
              <p>{item.category_name || "—"}</p>
              <p className="amt-col">
                ₹{parseFloat(item.amount).toLocaleString("en-IN")}
              </p>
              <p>{item.expense_date}</p>

              {/* ✅ Actions — Right aligned */}
              <div
                className="action-btns"
                style={{ justifyContent: "flex-end" }}
              >
                <button
                  className="action-edit-btn"
                  onClick={() => openEdit(item)}
                >
                  <EditIcon /> Edit
                </button>
                <button
                  className="action-del-btn"
                  onClick={() => deleteExpense(item.id)}
                >
                  <DeleteIcon /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* ── MOBILE CARDS ── */}
      <div className="mobile-cards">
        {filtered.map((item) => (
          <div className="mobile-card" key={item.id}>
            <div className="mc-top">
              <span className="mc-title">{item.title}</span>
              <span className="mc-amt">
                ₹{parseFloat(item.amount).toLocaleString("en-IN")}
              </span>
            </div>
            <div className="mc-bottom">
              <span className="mc-cat">{item.category_name || "Other"}</span>
              <span className="mc-date">{item.expense_date}</span>
              <button
                className="action-edit-btn"
                onClick={() => openEdit(item)}
              >
                <EditIcon /> Edit
              </button>
              <button
                className="action-del-btn"
                onClick={() => deleteExpense(item.id)}
              >
                <DeleteIcon /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* ── MODAL ── */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? "Edit Expense" : "Add Expense"}</h3>
              <button onClick={closeModal}>✕</button>
            </div>

            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
            <input
              type="number"
              placeholder="Amount (₹)"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />

            {/* Category Dropdown */}
            <div className="custom-select-wrapper">
              <div
                className={`custom-select-trigger ${catDropdown ? "open" : ""}`}
                onClick={() => {
                  setCatDropdown(!catDropdown);
                  setAccDropdown(false);
                }}
              >
                <span>{selectedCatName}</span>
                <span className="arrow">{catDropdown ? "▲" : "▼"}</span>
              </div>
              {catDropdown && (
                <div className="custom-dropdown">
                  {categories.length === 0 ? (
                    <div className="dropdown-item disabled">No categories found</div>
                  ) : (
                    categories.map((c) => (
                      <div
                        key={c.id}
                        className={`dropdown-item ${
                          String(form.category) === String(c.id) ? "selected" : ""
                        }`}
                        onClick={() => {
                          setForm({ ...form, category: c.id });
                          setCatDropdown(false);
                        }}
                      >
                        {c.category_name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Account Dropdown */}
            <div className="custom-select-wrapper">
              <div
                className={`custom-select-trigger ${accDropdown ? "open" : ""}`}
                onClick={() => {
                  setAccDropdown(!accDropdown);
                  setCatDropdown(false);
                }}
              >
                <span>{selectedAccName}</span>
                <span className="arrow">{accDropdown ? "▲" : "▼"}</span>
              </div>
              {accDropdown && (
                <div className="custom-dropdown">
                  {accounts.length === 0 ? (
                    <div className="dropdown-item disabled">No accounts found</div>
                  ) : (
                    accounts.map((a) => (
                      <div
                        key={a.id}
                        className={`dropdown-item ${
                          String(form.account) === String(a.id) ? "selected" : ""
                        }`}
                        onClick={() => {
                          setForm({ ...form, account: a.id });
                          setAccDropdown(false);
                        }}
                      >
                        {a.account_name}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <input
              type="date"
              value={form.expense_date}
              onChange={(e) =>
                setForm({ ...form, expense_date: e.target.value })
              }
            />
            <input
              placeholder="Notes (optional)"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
            <button className="modal-submit" onClick={save}>
              {editItem ? "Update" : "Add"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;