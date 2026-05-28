import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Login.css";

const EyeOpen = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeClosed = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

function Login() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch("http://127.0.0.1:8000/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: formData.username,
          password: formData.password,
        }),
      });

      const contentType = response.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.access);
        localStorage.setItem("access", data.access);
        localStorage.setItem("refresh", data.refresh);
        localStorage.setItem("userId", data.user_id);
        localStorage.setItem("username", data.username);
        navigate("/dashboard");
      } else {
        setError(data.detail || "Invalid username or password");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("Server error. Make sure Django is running on port 8000.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <nav className="navbar">
        <div className="logo" onClick={() => navigate("/")}>
          <div className="logo-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div>
            <span className="logo-name">ExpenseRecord</span>
            <span className="logo-sub">Smart finance tracking</span>
          </div>
        </div>
        <div className="nav-buttons">
          <button className="login-btn">Log in</button>
          <button className="start-btn" onClick={() => navigate("/signup")}>Start free</button>
        </div>
      </nav>

      <div className="login-container">
        <div className="login-card">
          <div className="login-card-header">
            <div>
              <p className="login-eyebrow">Expense Tracker</p>
              <h2>Welcome back</h2>
              <p className="login-sub">Log in to manage your finances</p>
            </div>
            <div className="login-secure-badge">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              256-bit encrypted
            </div>
          </div>

          <div className="login-stats">
            <div className="login-stat">
              <span className="stat-val">₹48k</span>
              <span className="stat-lbl">Saved this yr</span>
              <span className="stat-up">+18%</span>
            </div>
            <div className="login-stat">
              <span className="stat-val">124</span>
              <span className="stat-lbl">Entries</span>
              <span className="stat-up">this month</span>
            </div>
            <div className="login-stat">
              <span className="stat-val">8</span>
              <span className="stat-lbl">Categories</span>
              <span className="stat-up">active</span>
            </div>
          </div>

          {error && (
            <div className="login-error">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <label className="field-label">Username</label>
            <input type="text" name="username" placeholder="your_username" onChange={handleChange} value={formData.username} required />

            <label className="field-label">Password</label>
            <div className="login-input-eye">
              <input type={showPassword ? "text" : "password"} name="password" placeholder="••••••••" onChange={handleChange} value={formData.password} required />
              <span className="login-eye-icon" onClick={() => setShowPassword(!showPassword)}>
                {showPassword ? <EyeOpen /> : <EyeClosed />}
              </span>
            </div>

            <div className="forgot-row">
              <span className="forgot-link">Forgot password?</span>
            </div>

            <button className="login-submit" type="submit" disabled={loading}>
              {loading ? <span className="login-spinner" /> : "Log in to ExpenseRecord"}
            </button>
          </form>

          <div className="login-divider">
            <span className="divider-line" /><span className="divider-text">or continue with</span><span className="divider-line" />
          </div>

          <button className="login-google-btn">
            <svg width="15" height="15" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="signup-link">
            Don't have an account? <span onClick={() => navigate("/signup")}>Sign up free</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;