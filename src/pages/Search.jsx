import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Search.css";

function Search() {
  const [query, setQuery] = useState("");
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    setLoading(true);
    axios.get("http://127.0.0.1:8000/expenses/", { headers })
      .then((res) => setExpenses(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const filtered = expenses.filter((e) =>
    e.title?.toLowerCase().includes(query.toLowerCase()) ||
    e.category_name?.toLowerCase().includes(query.toLowerCase())
  );

  const COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];

  return (
    <div className="search-page">

      {/* HEADER */}
      <div className="search-header">
        <h2>Search Expenses</h2>
        <p>{expenses.length} total records</p>
      </div>

      {/* SEARCH INPUT */}
      <div className="search-input-wrap">
        <span className="search-ico">🔍</span>
        <input
          type="text"
          placeholder="Search by title or category..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus
        />
        {query && (
          <button className="search-clear" onClick={() => setQuery("")}>✕</button>
        )}
      </div>

      {/* RESULT COUNT */}
      {query && (
        <p className="search-result-count">
          {filtered.length > 0
            ? `${filtered.length} result${filtered.length > 1 ? "s" : ""} found`
            : "No results found"}
        </p>
      )}

      {/* CONTENT */}
      {loading ? (
        <div className="search-empty">
          <span>⏳</span>
          <p>Loading...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="search-empty">
          <span>{query ? "😕" : "🔎"}</span>
          <p>{query ? "No results found" : "Start typing to search"}</p>
        </div>
      ) : (
        <div className="search-results">
          {filtered.map((item, i) => {
            const color = COLORS[i % COLORS.length];
            return (
              <div className="search-card" key={item.id}>
                <div className="sc-left">
                  <div className="sc-dot" style={{ background: color, boxShadow: `0 0 8px ${color}66` }} />
                  <div className="sc-info">
                    <p className="sc-title">{item.title}</p>
                    <span className="sc-cat"
                      style={{ color, background: color + "15", borderColor: color + "44" }}>
                      {item.category_name || "Other"}
                    </span>
                  </div>
                </div>
                <div className="sc-right">
                  <p className="sc-amt" style={{ color }}>
                    ₹{parseFloat(item.amount).toLocaleString("en-IN")}
                  </p>
                  <span className="sc-date">{item.expense_date || item.date}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Search;