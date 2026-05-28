import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Chart, registerables } from "chart.js";
import "./Dashboard.css";

Chart.register(...registerables);

function Dashboard() {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({
    total_this_month: 0,
    total_last_month: 0,
    transaction_count: 0,
    daily_avg: 0,
  });

  const areaRef = useRef(null);
  const donutRef = useRef(null);
  const barRef = useRef(null);
  const areaChartInstance = useRef(null);
  const donutChartInstance = useRef(null);
  const barChartInstance = useRef(null);

  const username = localStorage.getItem("username") || "User";
  const token = localStorage.getItem("access") || localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const getGreeting = () => {
    const hour = now.getHours();
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    if (hour >= 17 && hour < 21) return "Good Evening";
    return "Good Night";
  };

  const fetchAll = async () => {
    try {
      const [expRes, sumRes] = await Promise.all([
        axios.get("http://127.0.0.1:8000/expenses/", { headers }),
        axios.get("http://127.0.0.1:8000/expenses/summary/", { headers }),
      ]);
      setExpenses(expRes.data);
      setSummary(sumRes.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // This month expenses
  const thisMonthExp = expenses.filter((e) => {
    const d = new Date(e.expense_date || e.date);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });

  // Category breakdown
  const catMap = {};
  thisMonthExp.forEach((e) => {
    const name = e.category_name || "Other";
    catMap[name] = (catMap[name] || 0) + parseFloat(e.amount || 0);
  });
  const catBreakdown = Object.entries(catMap)
    .map(([name, amt]) => ({ name, amount: amt }))
    .sort((a, b) => b.amount - a.amount);

  // Last 6 months trend data
  const buildChartData = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(currentYear, currentMonth - i, 1);
      const m = d.getMonth();
      const y = d.getFullYear();
      const label = d.toLocaleString("default", { month: "short" });
      const total = expenses
        .filter((e) => {
          const ed = new Date(e.expense_date || e.date);
          return ed.getMonth() === m && ed.getFullYear() === y;
        })
        .reduce((s, e) => s + parseFloat(e.amount || 0), 0);
      months.push({ month: label, amount: Math.round(total) });
    }
    return months;
  };

  // Day-wise spending (current month)
  const buildDayData = () => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const dayTotals = Array(7).fill(0);
    thisMonthExp.forEach((e) => {
      const d = new Date(e.expense_date || e.date);
      dayTotals[d.getDay()] += parseFloat(e.amount || 0);
    });
    return { labels: days, data: dayTotals.map(Math.round) };
  };

  const COLORS = ["#378ADD", "#1D9E75", "#D4537E", "#EF9F27", "#7F77DD", "#D85A30"];

  // ── AREA CHART ──
  useEffect(() => {
    if (!areaRef.current || expenses.length === 0) return;
    const chartData = buildChartData();
    const ctx = areaRef.current.getContext("2d");

    if (areaChartInstance.current) areaChartInstance.current.destroy();

    const grad = ctx.createLinearGradient(0, 0, 0, 220);
    grad.addColorStop(0, "rgba(55,138,221,0.4)");
    grad.addColorStop(1, "rgba(55,138,221,0.0)");

    areaChartInstance.current = new Chart(ctx, {
      type: "line",
      data: {
        labels: chartData.map((d) => d.month),
        datasets: [
          {
            label: "Spent",
            data: chartData.map((d) => d.amount),
            fill: true,
            backgroundColor: grad,
            borderColor: "#378ADD",
            borderWidth: 2.5,
            tension: 0.45,
            pointBackgroundColor: "#378ADD",
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBorderWidth: 0,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0d1526",
            borderColor: "rgba(59,130,246,0.3)",
            borderWidth: 1,
            titleColor: "#64748b",
            bodyColor: "#60a5fa",
            bodyFont: { size: 14, weight: "600" },
            padding: 10,
            callbacks: {
              label: (ctx) => ` ₹${ctx.parsed.y.toLocaleString("en-IN")}`,
            },
          },
        },
        scales: {
          x: {
            grid: { color: "rgba(255,255,255,0.05)" },
            ticks: { color: "#64748b", font: { size: 12 } },
            border: { dash: [3, 3], color: "rgba(255,255,255,0.05)" },
          },
          y: {
            grid: { color: "rgba(255,255,255,0.05)" },
            border: { display: false },
            ticks: {
              color: "#64748b",
              font: { size: 11 },
              callback: (v) =>
                `₹${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`,
            },
          },
        },
      },
    });
  }, [expenses]);

  // ── DONUT CHART ──
  useEffect(() => {
    if (!donutRef.current) return;
    if (donutChartInstance.current) donutChartInstance.current.destroy();

    const labels = catBreakdown.slice(0, 5).map((c) => c.name);
    const data = catBreakdown.slice(0, 5).map((c) => Math.round(c.amount));
    const colors = COLORS.slice(0, labels.length);

    donutChartInstance.current = new Chart(donutRef.current, {
      type: "doughnut",
      data: {
        labels,
        datasets: [
          {
            data,
            backgroundColor: colors,
            borderWidth: 3,
            borderColor: "#0d1526",
            hoverOffset: 10,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "70%",
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0d1526",
            borderColor: "rgba(59,130,246,0.3)",
            borderWidth: 1,
            titleColor: "#64748b",
            bodyColor: "#e8f0ff",
            padding: 10,
            callbacks: {
              label: (ctx) =>
                ` ₹${ctx.parsed.toLocaleString("en-IN")}`,
            },
          },
        },
      },
    });
  }, [expenses]);

  // ── BAR CHART ──
  useEffect(() => {
    if (!barRef.current) return;
    if (barChartInstance.current) barChartInstance.current.destroy();

    const { labels, data } = buildDayData();
    const maxVal = Math.max(...data);

    barChartInstance.current = new Chart(barRef.current, {
      type: "bar",
      data: {
        labels,
        datasets: [
          {
            label: "Spent",
            data,
            backgroundColor: data.map((v) =>
              v === maxVal
                ? "#D4537E"
                : v >= maxVal * 0.6
                ? "#EF9F27"
                : "#378ADD"
            ),
            borderRadius: 7,
            borderSkipped: false,
            maxBarThickness: 28,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: "#0d1526",
            borderColor: "rgba(59,130,246,0.3)",
            borderWidth: 1,
            titleColor: "#64748b",
            bodyColor: "#e8f0ff",
            padding: 10,
            callbacks: {
              label: (ctx) =>
                ` ₹${ctx.parsed.y.toLocaleString("en-IN")}`,
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: "#64748b", font: { size: 12 } },
            border: { display: false },
          },
          y: {
            grid: { color: "rgba(255,255,255,0.05)" },
            border: { display: false },
            ticks: {
              color: "#64748b",
              font: { size: 11 },
              callback: (v) =>
                `₹${v >= 1000 ? (v / 1000).toFixed(0) + "k" : v}`,
            },
          },
        },
      },
    });
  }, [expenses]);

  const CARD_COLORS = ["#3b82f6", "#10b981", "#8b5cf6", "#f59e0b", "#ef4444", "#ec4899"];

  return (
    <div className="dash">
      {/* HEADER */}
      <div className="dash-header">
        <div className="dash-header-left">
          <div className="dash-badge">📊 Live Dashboard</div>
          <h2>
            {getGreeting()},{" "}
            <span className="dash-username">{username}</span>
          </h2>
          <p>
            {now.toLocaleString("default", { month: "long" })} {currentYear} —
            spending overview
          </p>
        </div>
        <div className="dash-actions">
          <button className="dash-icon-btn" onClick={fetchAll} title="Refresh">
            <span>🔄</span>
          </button>
          <button
            className="dash-add-btn"
            onClick={() => navigate("/expenses")}
          >
            <span>+</span> Add Expense
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="dash-stats">
        <div className="dash-card dash-card--blue">
          <div className="dash-card-icon">💰</div>
          <p>THIS MONTH</p>
          <h3>₹{summary.total_this_month.toLocaleString("en-IN")}</h3>
          <span>total spent</span>
        </div>
        <div className="dash-card dash-card--green">
          <div className="dash-card-icon">📅</div>
          <p>DAILY AVG</p>
          <h3>₹{summary.daily_avg.toLocaleString("en-IN")}</h3>
          <span>
            per day in {now.toLocaleString("default", { month: "short" })}
          </span>
        </div>
        <div className="dash-card dash-card--purple">
          <div className="dash-card-icon">🧾</div>
          <p>TRANSACTIONS</p>
          <h3>{summary.transaction_count}</h3>
          <span>this month</span>
        </div>
        <div className="dash-card dash-card--amber">
          <div className="dash-card-icon">🗓️</div>
          <p>LAST MONTH</p>
          <h3>₹{summary.total_last_month.toLocaleString("en-IN")}</h3>
          <span>total spent</span>
        </div>
      </div>

      {/* AREA CHART — 6 month trend */}
      <div className="dash-chart-box">
        <div className="dash-box-header">
          <h3>📈 Spending Trend</h3>
          <span className="dash-pill">Last 6 months</span>
        </div>
        <div style={{ position: "relative", width: "100%", height: "240px" }}>
          <canvas ref={areaRef}></canvas>
        </div>
      </div>

      {/* ROW — Donut + Bar */}
      <div className="dash-row dash-row--charts">
        {/* Donut Chart */}
        <div className="dash-box">
          <div className="dash-box-header">
            <h3>🍩 Category Split</h3>
            <span className="dash-pill">{catBreakdown.length} categories</span>
          </div>
          <div className="donut-wrap">
            <div style={{ position: "relative", height: "200px" }}>
              <canvas ref={donutRef}></canvas>
            </div>
            {/* Center label */}
            <div className="donut-center">
              <span className="donut-total-label">Total</span>
              <span className="donut-total-value">
                ₹{Math.round(summary.total_this_month / 1000)}k
              </span>
            </div>
          </div>
          {/* Legend */}
          <div className="donut-legend">
            {catBreakdown.slice(0, 5).map((cat, i) => (
              <div key={i} className="donut-leg-item">
                <span
                  className="donut-leg-dot"
                  style={{ background: COLORS[i] }}
                />
                <span className="donut-leg-name">{cat.name}</span>
                <span className="donut-leg-amt">
                  ₹{Math.round(cat.amount).toLocaleString("en-IN")}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart */}
        <div className="dash-box">
          <div className="dash-box-header">
            <h3>📊 Spend by Day</h3>
            <span className="dash-pill">This month</span>
          </div>
          <div className="bar-legend">
            <span>
              <span className="bar-leg-dot" style={{ background: "#D4537E" }} />
              Highest
            </span>
            <span>
              <span className="bar-leg-dot" style={{ background: "#EF9F27" }} />
              High
            </span>
            <span>
              <span className="bar-leg-dot" style={{ background: "#378ADD" }} />
              Normal
            </span>
          </div>
          <div style={{ position: "relative", height: "200px" }}>
            <canvas ref={barRef}></canvas>
          </div>
        </div>
      </div>

      {/* Recent Expenses */}
      <div className="dash-box dash-box--full">
        <div className="dash-box-header">
          <h3>Recent Expenses</h3>
          <span className="dash-pill">{thisMonthExp.length} this month</span>
        </div>
        {thisMonthExp.length === 0 ? (
          <div className="dash-empty">
            <span>🪙</span>
            <p>No expenses this month</p>
          </div>
        ) : (
          thisMonthExp.slice(0, 6).map((e, i) => (
            <div className="dash-expense-row" key={i}>
              <div className="dash-exp-left">
                <div
                  className="dash-exp-dot"
                  style={{
                    background: CARD_COLORS[i % CARD_COLORS.length],
                    boxShadow: `0 0 8px ${CARD_COLORS[i % CARD_COLORS.length]}66`,
                  }}
                />
                <div>
                  <p className="dash-exp-title">{e.title}</p>
                  <span className="dash-exp-cat">
                    {e.category_name || "Other"}
                  </span>
                </div>
              </div>
              <div className="dash-exp-right">
                <p
                  className="dash-exp-amt"
                  style={{ color: CARD_COLORS[i % CARD_COLORS.length] }}
                >
                  ₹{parseFloat(e.amount).toLocaleString("en-IN")}
                </p>
                <span className="dash-exp-date">
                  {e.expense_date || e.date}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Dashboard;