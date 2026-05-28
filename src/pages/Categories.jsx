import React, { useEffect, useState } from "react";
import axios from "axios";
import '../components/Responsive.css'

function Categories() {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [name, setName] = useState("");

  const token = localStorage.getItem("access") || localStorage.getItem("token");
  const userId = localStorage.getItem("userId");
  const headers = { Authorization: `Bearer ${token}` };

  const fetchData = () => {
    axios
      .get("http://127.0.0.1:8000/categories/", { headers })
      .then((res) => setCategories(res.data))
      .catch((err) => console.error(err));
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => { setEditItem(null); setName(""); setShowModal(true); };
  const openEdit = (cat) => { setEditItem(cat); setName(cat.category_name); setShowModal(true); };
  const closeModal = () => { setShowModal(false); setEditItem(null); setName(""); };

  const handleSubmit = () => {
    if (!name.trim()) return;
    const data = { user: parseInt(userId), category_name: name, is_active: "true" };
    if (editItem) {
      axios.put(`http://127.0.0.1:8000/categories/${editItem.id}/`, data, { headers })
        .then(() => { closeModal(); fetchData(); })
        .catch((err) => console.error("Error:", err.response?.data));
    } else {
      axios.post("http://127.0.0.1:8000/categories/", data, { headers })
        .then(() => { closeModal(); fetchData(); })
        .catch((err) => console.error("Error:", err.response?.data));
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm("Delete this category?")) return;
    axios.delete(`http://127.0.0.1:8000/categories/${id}/`, { headers })
      .then(() => fetchData())
      .catch((err) => console.error(err));
  };

  return (
    <div className="cat-page">
      <div className="cat-header">
        <div>
          <h2>Categories</h2>
          <p>Manage your expense categories</p>
        </div>
        <button className="add-btn" onClick={openAdd}>+ Add Category</button>
      </div>

      <div className="cat-list">
        {categories.length === 0 ? (
          <p className="no-data">No categories found</p>
        ) : (
          categories.map((cat) => (
            <div className="cat-card" key={cat.id}>
              <div className="cat-info">
                <span className="cat-dot-icon">◈</span>
                <span className="cat-name">{cat.category_name}</span>
              </div>
              <div className="cat-actions">
                {/* ✅ Styled Edit Button */}
                <button className="action-edit-btn" onClick={() => openEdit(cat)}>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit
                </button>
                {/* ✅ Styled Delete Button */}
                <button className="action-del-btn" onClick={() => handleDelete(cat.id)}>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{editItem ? "Edit Category" : "Add Category"}</h3>
              <button className="close-btn" onClick={closeModal}>✕</button>
            </div>
            <input
              type="text"
              placeholder="Category name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <button className="modal-submit" onClick={handleSubmit}>
              {editItem ? "Update" : "Add"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Categories;