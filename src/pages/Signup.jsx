import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Signup.css";
import axios from "axios";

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

function getPasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "", width: "0%" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { label: "Too weak", color: "#ef4444", width: "20%" },
    { label: "Weak",     color: "#f97316", width: "40%" },
    { label: "Fair",     color: "#eab308", width: "60%" },
    { label: "Good",     color: "#22c55e", width: "80%" },
    { label: "Strong",   color: "#10b981", width: "100%" },
  ];
  return map[score];
}

function Signup() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "", email: "", password: "", phone: "",
    first_name: "", last_name: "", is_active: true,
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const strength = getPasswordStrength(formData.password);

  const handleSignup = async () => {
    const requestBody = {
      username: formData.name,
      email: formData.email,
      password: formData.password,
      phone: formData.phone,
      first_name: formData.first_name,
      last_name: formData.last_name,
      is_active: formData.is_active,
    };
    try {
      setLoading(true);
      const response = await axios.post("http://127.0.0.1:8000/users/", requestBody);
      alert("Signup successful ✅");
      console.log(response.data);
      navigate("/login");
    } catch (error) {
      console.error(error);
      if (error.response) {
        alert(error.response.data.error || "Signup failed ❌");
      } else {
        alert("Server error ❌");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sign-page">
      <nav className="sign-navbar">
        <div className="sign-logo" onClick={() => navigate("/")}>
          <div className="sign-logo-box">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <div>
            <span className="sign-logo-name">ExpenseRecord</span>
            <span className="sign-logo-sub">Smart finance tracking</span>
          </div>
        </div>
        <div className="sign-nav-btns">
          <button className="sign-nav-login" onClick={() => navigate("/login")}>Log in</button>
          <button className="sign-nav-start">Start free</button>
        </div>
      </nav>

      <div className="sign-container">
        <div className="sign-card">
          <p className="sign-eyebrow">Get started free</p>
          <h2 className="sign-title">Create your account</h2>
          <p className="sign-desc">Track every rupee. Save smarter every month.</p>

          {/* Row 1: First name + Last name */}
          <div className="sign-grid">
            <div>
              <label className="sign-label">First name</label>
              <input className="sign-input" type="text" name="first_name" placeholder="Ravi" onChange={handleChange} />
            </div>
            <div>
              <label className="sign-label">Last name</label>
              <input className="sign-input" type="text" name="last_name" placeholder="Kumar" onChange={handleChange} />
            </div>

            {/* Row 2: Username + Email */}
            <div>
              <label className="sign-label">Username</label>
              <input className="sign-input" type="text" name="name" placeholder="ravi_kumar" onChange={handleChange} />
            </div>
            <div>
              <label className="sign-label">Email address</label>
              <input className="sign-input" type="email" name="email" placeholder="ravi@example.com" onChange={handleChange} />
            </div>

            {/* Row 3: Phone + Password */}
            <div>
              <label className="sign-label">Phone number</label>
              <div className="sign-phone-wrap">
                <span className="sign-phone-pre">+91</span>
                <input className="sign-input sign-phone-inp" type="text" name="phone" placeholder="9876543210" onChange={handleChange} />
              </div>
            </div>
            <div>
              <label className="sign-label">Password</label>
              <div className="sign-input-eye">
                <input
                  className="sign-input"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Min. 8 characters"
                  onChange={handleChange}
                  value={formData.password}
                />
                <span className="sign-eye-icon" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOpen /> : <EyeClosed />}
                </span>
              </div>
            </div>
          </div>

          {/* Password strength */}
          {formData.password.length > 0 && (
            <div className="sign-strength-wrap">
              <div className="sign-strength-bar-bg">
                <div className="sign-strength-bar-fill" style={{ width: strength.width, background: strength.color }} />
              </div>
              <span className="sign-strength-label" style={{ color: strength.color }}>{strength.label}</span>
            </div>
          )}

          {/* Trust note */}
          <div className="sign-trust">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            Your data is encrypted and never shared. Free plan includes unlimited expense entries.
          </div>

          <button className="sign-btn" onClick={handleSignup} disabled={loading}>
            {loading ? <span className="sign-spinner" /> : "Create my account"}
          </button>

          <div className="sign-divider">
            <span className="sign-div-line" /><span className="sign-div-txt">or continue with</span><span className="sign-div-line" />
          </div>

          <button className="sign-google">
            <svg width="15" height="15" viewBox="0 0 24 24">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continue with Google
          </button>

          <p className="sign-footer">
            Already have an account? <span onClick={() => navigate("/login")}>Log in</span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;