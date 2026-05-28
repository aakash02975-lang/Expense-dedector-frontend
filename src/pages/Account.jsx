import React, { useEffect, useState } from "react";
import axios from "axios";
import './Account.css';

function Account() {
  const [accounts, setAccounts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState({ account_name: "", balance: "", account_type: "" });

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = () => {
    axios
      .get("http://127.0.0.1:8000/accounts/", { headers })
      .then((res) => setAccounts(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditItem(null);
    setForm({ account_name: "", balance: "", account_type: "" });
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      account_name: item.account_name,
      balance: item.balance,
      account_type: item.account_type,
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditItem(null);
    setForm({ account_name: "", balance: "", account_type: "" });
  };

  const handleSubmit = () => {
    if (!form.account_name || !form.balance || !form.account_type) {
      alert("Fill all fields");
      return;
    }

    const data = {
      user: parseInt(userId),
      account_name: form.account_name,
      balance: parseFloat(form.balance),
      account_type: form.account_type,
    };

    if (editItem) {
      axios
        .put(`http://127.0.0.1:8000/accounts/${editItem.id}/`, data, { headers })
        .then(() => { closeModal(); fetchData(); })
        .catch((err) => console.error("Error:", err.response?.data));
    } else {
      axios
        .post("http://127.0.0.1:8000/accounts/", data, { headers })
        .then(() => { closeModal(); fetchData(); })
        .catch((err) => console.error("Error:", err.response?.data));
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this account?")) return;
    axios
      .delete(`http://127.0.0.1:8000/accounts/${id}/`, { headers })
      .then(() => fetchData())
      .catch((err) => console.error(err));
  };

  const totalBalance = accounts.reduce((s, a) => s + parseFloat(a.balance || 0), 0);

  return (
    <div className="account-page">
      <div className="account-header">
        <div>
          <h2>Accounts</h2>
          <p>Manage your bank and cash accounts</p>
        </div>
        <button className="add-btn" onClick={openAdd}>
          <span className="add-icon">+</span> Add Account
        </button>
      </div>

      {/* TOTAL BALANCE CARD */}
      <div className="balance-card">
        <div className="balance-info">
          <span className="balance-label">Total Balance</span>
          <span className="balance-sub">Across all accounts</span>
        </div>
        <span className="balance-amount">₹{totalBalance.toLocaleString("en-IN")}</span>
      </div>

      {/* DESKTOP TABLE */}
      <div className="table-wrapper">
        <div className="table">
          <div className="table-head">
            <p>Account Name</p>
            <p>Type</p>
            <p>Balance</p>
            <p>Actions</p>
          </div>
          {accounts.length === 0 ? (
            <p className="no-data">No accounts found</p>
          ) : (
            accounts.map((item) => (
              <div className="table-row" key={item.id}>
                <p className="account-name-cell">
                  <span className="account-avatar">{item.account_name.charAt(0).toUpperCase()}</span>
                  {item.account_name}
                </p>
                <p><span className={`type-badge type-${item.account_type}`}>{item.account_type}</span></p>
                <p className="amt-col">₹{parseFloat(item.balance).toLocaleString("en-IN")}</p>
                <div className="action-btns">
                  <button className="edit-btn" onClick={() => openEdit(item)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                    Edit
                  </button>
                  <button className="del-btn" onClick={() => handleDelete(item.id)}>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="3 6 5 6 21 6"/>
                      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      <path d="M10 11v6M14 11v6"/>
                      <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                    </svg>
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* MOBILE CARDS */}
      <div className="mobile-cards">
        {accounts.map((item) => (
          <div className="mobile-card" key={item.id}>
            <div className="mc-top">
              <div className="mc-left">
                <span className="account-avatar">{item.account_name.charAt(0).toUpperCase()}</span>
                <div>
                  <span className="mc-title">{item.account_name}</span>
                  <span className={`type-badge type-${item.account_type}`}>{item.account_type}</span>
                </div>
              </div>
              <span className="mc-amt">₹{parseFloat(item.balance).toLocaleString("en-IN")}</span>
            </div>
            <div className="mc-bottom">
              <button className="edit-btn" onClick={() => openEdit(item)}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                  <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                </svg>
                Edit
              </button>
              <button className="del-btn" onClick={() => handleDelete(item.id)}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="3 6 5 6 21 6"/>
                  <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                  <path d="M10 11v6M14 11v6"/>
                  <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
                </svg>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{editItem ? "Edit Account" : "Add Account"}</h3>
                <p className="modal-sub">{editItem ? "Update your account details" : "Fill in the details below"}</p>
              </div>
              <button className="close-btn" onClick={closeModal}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>

            <div className="form-group">
              <label>Account Name</label>
              <input
                placeholder="e.g. SBI Savings"
                value={form.account_name}
                onChange={(e) => setForm({ ...form, account_name: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Balance (₹)</label>
              <input
                type="number"
                placeholder="0.00"
                value={form.balance}
                onChange={(e) => setForm({ ...form, balance: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Account Type</label>
              <select
                value={form.account_type}
                onChange={(e) => setForm({ ...form, account_type: e.target.value })}
              >
                <option value="">Select Type</option>
                <option value="cash">Cash</option>
                <option value="bank">Bank</option>
                <option value="card">Card</option>
                <option value="wallet">Wallet</option>
              </select>
            </div>

            <div className="modal-actions">
              <button className="cancel-btn" onClick={closeModal}>Cancel</button>
              <button className="modal-submit" onClick={handleSubmit}>
                {editItem ? "Update Account" : "Add Account"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Account;