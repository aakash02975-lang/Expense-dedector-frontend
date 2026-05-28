import React, { useEffect, useState } from "react";
import axios from "axios";
import '../components/Responsive.css'

function Monthly() {
  const [data, setData] = useState(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const token = localStorage.getItem("access") || localStorage.getItem("token");;
  const headers = { Authorization: `Bearer ${token}` };

  useEffect(() => {
    if (!token) { setError("Not authenticated. Please login."); return; }
    setLoading(true);
    setError(null);
    axios
      .get("http://127.0.0.1:8000/expenses/monthly/", {
        headers,
        params: { month: selectedMonth, year: selectedYear },
      })
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.response?.status === 401) setError("Session expired. Please login again.");
        else setError("Failed to load monthly data.");
        console.error(err);
      })
      .finally(() => setLoading(false));
  }, [selectedMonth, selectedYear]);

  const COLORS = ["#10b981","#ef4444","#3b82f6","#f59e0b","#8b5cf6","#ec4899"];
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const total     = data?.total_spent ?? 0;
  const txnCount  = data?.transaction_count ?? 0;
  const avgPerExp = data?.avg_per_expense ?? 0;
  const dailyAvg  = data?.daily_avg ?? 0;
  const catData   = data?.category_breakdown ?? [];

  if (loading) return <div className="monthly"><p style={{color:"var(--text-muted)",textAlign:"center",paddingTop:"80px"}}>Loading...</p></div>;
  if (error)   return <div className="monthly"><p style={{color:"#ef4444",textAlign:"center",paddingTop:"80px"}}>{error}</p></div>;

  return (
    <div className="monthly">
      <div className="monthly-header">
        <div>
          <h2>Monthly Overview</h2>
          <p>{months[selectedMonth - 1]} {selectedYear}</p>
        </div>
        <div className="filters">
          <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)}>
            {months.map((m, i) => <option key={i} value={i + 1}>{m}</option>)}
          </select>
          <select value={selectedYear} onChange={(e) => setSelectedYear(e.target.value)}>
            {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      <div className="stats">
        <div className="card"><p>TOTAL SPENT</p><h3>₹{total.toLocaleString("en-IN")}</h3></div>
        <div className="card"><p>TRANSACTIONS</p><h3>{txnCount}</h3><span>this period</span></div>
        <div className="card"><p>AVG PER EXPENSE</p><h3>₹{parseFloat(avgPerExp).toLocaleString("en-IN")}</h3></div>
        <div className="card"><p>DAILY AVG</p><h3>₹{parseFloat(dailyAvg).toLocaleString("en-IN")}</h3><span>per day</span></div>
      </div>

      <div className="row">
        <div className="box large">
          <h3>Category Breakdown</h3>
          {catData.length === 0 ? (
            <p className="no-data">No data for this month</p>
          ) : catData.map((cat, i) => (
            <div key={i} className="cat-row">
              <div className="cat-label">
                <span className="cat-dot" style={{background: COLORS[i % COLORS.length]}} />
                <span>{cat.category_name}</span>
                <span className="cat-pct">{cat.percentage}%</span>
                <span className="cat-amt">₹{cat.total_amount.toLocaleString("en-IN")}</span>
              </div>
              <div className="prog-bg">
                <div className="prog-fill" style={{width:`${cat.percentage}%`, background: COLORS[i % COLORS.length]}} />
              </div>
            </div>
          ))}
        </div>
        <div className="box small">
          <h3>Summary</h3>
          <div className="summary-items">
            <div className="sum-item"><span>Total</span><strong>₹{total.toLocaleString("en-IN")}</strong></div>
            <div className="sum-item"><span>Transactions</span><strong>{txnCount}</strong></div>
            <div className="sum-item"><span>Categories</span><strong>{catData.length}</strong></div>
            <div className="sum-item"><span>Daily Avg</span><strong>₹{parseFloat(dailyAvg).toLocaleString("en-IN")}</strong></div>
            <div className="sum-item"><span>Highest</span><strong>{catData[0] ? `₹${catData[0].total_amount.toLocaleString("en-IN")}` : "—"}</strong></div>
          </div>
        </div>
      </div>

      <div className="table">
        <div className="table-head">
          <p>#</p><p>Category</p><p>Txns</p><p>Amount</p><p>Share</p>
        </div>
        {catData.length === 0 ? (
          <p className="no-data">No transactions for this period</p>
        ) : catData.map((item, i) => (
          <div className="table-row" key={i}>
            <p>{String(i + 1).padStart(2, "0")}</p>
            <p>{item.category_name}</p>
            <p>{item.transaction_count}</p>
            <p>₹{item.total_amount.toLocaleString("en-IN")}</p>
            <p style={{color: COLORS[i % COLORS.length]}}>{item.percentage}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Monthly;