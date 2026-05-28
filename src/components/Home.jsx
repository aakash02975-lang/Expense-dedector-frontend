import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();
  const [spend, setSpend] = useState(3000);
  const [improve, setImprove] = useState(18);
  const savings = Math.round(spend * (improve / 100) * 12);

  const [count, setCount] = useState({ users: 0, expenses: 0, saved: 0 });

  useEffect(() => {
    const targets = { users: 12000, expenses: 850000, saved: 24000000 };
    const steps = 60;
    const interval = 2000 / steps;
    let step = 0;
    const timer = setInterval(() => {
      step++;
      const p = step / steps;
      setCount({
        users: Math.round(targets.users * p),
        expenses: Math.round(targets.expenses * p),
        saved: Math.round(targets.saved * p),
      });
      if (step >= steps) clearInterval(timer);
    }, interval);
    return () => clearInterval(timer);
  }, []);

  const formatSaved = (val) => `₹${(val / 100000).toFixed(0)}L+`;

  const features = [
    { icon: "📊", title: "Live Analytics", desc: "Real-time daily & monthly visuals to track every rupee." },
    { icon: "🎯", title: "Smart Budgets", desc: "Set category caps. Stay on track with intelligent alerts." },
    { icon: "🤖", title: "AI Assistant", desc: "Chat with your data. Get instant insights and advice." },
    { icon: "🔒", title: "Private & Secure", desc: "Local token auth. No ads. Your data stays yours." },
  ];

  const chats = [
    { from: "user", text: "How is my budget looking this month?" },
    { from: "bot", text: "You've spent ₹1,240 of your ₹2,000 budget. You're on track! 🎯 High spending on food delivery — consider cooking once a day to save ~₹200/mo." },
    { from: "user", text: "Show me my top spending category." },
  ];

  const stats = [
    { value: "12K+", label: "Active Users" },
    { value: "8.5L+", label: "Expenses Tracked" },
    { value: "₹240L+", label: "Saved by Users" },
  ];

  return (
    <div className="home">

      {/* ── NAVBAR ── */}
      <nav className="h-nav">
        <div className="h-logo">
          <div className="h-logo-box">E</div>
          <span>ExpenseRecord</span>
        </div>
        <div className="h-nav-btns">
          <button onClick={() => navigate("/login")} className="h-login">Log in</button>
          <button onClick={() => navigate("/signup")} className="h-start">Start free</button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="h-hero">
        <div className="h-hero-left">
          <div className="h-badge">✦ Free • AI-Powered • No ads</div>
          <h1>
            Track every rupee.<br />
            <span className="h-accent">Save smarter.</span>
          </h1>
          <p>
            The best free <strong>expense tracker</strong> to master your money.
            Smart budgets, AI insights, and real-time analytics — all in one place.
          </p>
          <div className="h-btns">
            <button onClick={() => navigate("/signup")} className="h-primary">
              Create free account →
            </button>
            <button onClick={() => navigate("/dashboard")} className="h-outline">
              Open dashboard
            </button>
          </div>
          <div className="h-trust">
            <span>🔒 Private by design</span>
            <span>🌐 40+ currencies</span>
            <span>⚡ Real-time sync</span>
          </div>
        </div>

        {/* ── SIMULATOR ── */}
        <div className="h-simulator">
          <div className="h-sim-head">
            <div className="h-sim-icon-wrap">🎯</div>
            <div>
              <p className="h-sim-title">Savings Simulator</p>
              <p className="h-sim-sub">See how small changes add up</p>
            </div>
          </div>

          <div className="h-sim-body">
            <div className="h-sim-field">
              <label>Monthly Spend</label>
              <div className="h-sim-input">
                <span className="h-sim-prefix">₹</span>
                <input
                  type="number"
                  value={spend}
                  onChange={(e) => setSpend(Number(e.target.value))}
                />
              </div>
            </div>

            <div className="h-sim-field">
              <label>Improve by <strong className="h-improve-val">{improve}%</strong></label>
              <div className="h-range-wrap">
                <span className="h-range-min">1%</span>
                <input
                  type="range" min="1" max="50" value={improve}
                  onChange={(e) => setImprove(Number(e.target.value))}
                />
                <span className="h-range-max">50%</span>
              </div>
            </div>
          </div>

          <div className="h-sim-result">
            <p>Potential yearly savings</p>
            <div className="h-sim-amount">₹{savings.toLocaleString("en-IN")}</div>
            <div className="h-sim-subtext">based on your spending habits</div>
          </div>

          <div className="h-sim-footer">
            <div className="h-sim-stat"><p>Daily insights</p><strong>Real-time</strong></div>
            <div className="h-sim-divider" />
            <div className="h-sim-stat"><p>Budget alerts</p><strong>Instant</strong></div>
            <div className="h-sim-divider" />
            <div className="h-sim-stat"><p>Price</p><strong>Free</strong></div>
          </div>
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="h-stats">
        {stats.map((s, i) => (
          <div key={i} className="h-stat-item">
            <div className="h-stat-val">{s.value}</div>
            <div className="h-stat-label">{s.label}</div>
          </div>
        ))}
      </section>

      {/* ── AI SECTION ── */}
      <section className="h-ai">
        <div className="h-ai-left">
          <div className="h-badge">✦ AI-Powered</div>
          <h2>Meet your financial<br /><span className="h-accent">co-pilot</span></h2>
          <p>
            Stop digging through spreadsheets. Ask your AI assistant about spending,
            trends, or get personalized advice to save more every month.
          </p>
          <ul className="h-ai-list">
            <li>✦ "How much did I spend on dining this month?"</li>
            <li>✦ "Show me my 6-month spending trend."</li>
            <li>✦ "Tips to reduce my grocery bill."</li>
          </ul>
          <button onClick={() => navigate("/ai")} className="h-ai-btn">
            Try AI Assistant →
          </button>
        </div>

        <div className="h-chat">
          <div className="h-chat-head">
            <div className="h-chat-avatar">🤖</div>
            <div>
              <p className="h-chat-name">Penny — AI Assistant</p>
              <span className="h-chat-online">● Online</span>
            </div>
          </div>
          <div className="h-chat-body">
            {chats.map((c, i) => (
              <div key={i} className={`h-msg h-msg--${c.from}`}>{c.text}</div>
            ))}
            <div className="h-typing">
              <span /><span /><span />
            </div>
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="h-features-wrap">
        <div className="h-features-head">
          <h2>Everything you need to<br /><span className="h-accent">manage money smarter</span></h2>
        </div>
        <div className="h-features">
          {features.map((f, i) => (
            <div className="h-feat-card" key={i}>
              <div className="h-feat-icon">{f.icon}</div>
              <h4>{f.title}</h4>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="h-cta">
        <div className="h-cta-inner">
          <h2>Start tracking for free today</h2>
          <p>No credit card. No hidden fees. Just smarter money management.</p>
          <button onClick={() => navigate("/signup")} className="h-primary">
            Create free account →
          </button>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="h-footer">
        <div className="h-footer-logo">
          <div className="h-logo-box">E</div>
          <span>ExpenseRecord</span>
        </div>
        <p>Free • AI-Powered • Private by design</p>
        <div className="h-footer-links">
          <span onClick={() => navigate("/login")}>Sign in</span>
          <span onClick={() => navigate("/signup")}>Sign up</span>
        </div>
      </footer>

    </div>
  );
}

export default Home;