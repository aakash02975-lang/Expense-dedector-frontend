import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import '../components/Responsive.css'

// ✅ Eye Icons
const EyeOpen = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeClosed = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
  </svg>
);

function Settings() {
  const navigate = useNavigate();
  const token = localStorage.getItem("access") || localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const [activeTab, setActiveTab] = useState("profile");
  const [theme, setTheme] = useState(
    document.body.getAttribute("data-theme") === "light" ? "light" : "dark"
  );

  const [profile, setProfile] = useState({
    username: localStorage.getItem("username") || "",
    email: localStorage.getItem("email") || "",
  });

  const [password, setPassword] = useState({
    old_password: "",
    new_password: "",
    confirm_password: "",
  });

  // ✅ Eye icon state — 3 fields-க்கும் தனித்தனியா
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [profileMsg, setProfileMsg] = useState("");
  const [passwordMsg, setPasswordMsg] = useState("");

  const handleProfileSave = () => {
    axios
      .put("http://127.0.0.1:8000/profile/update/", profile, { headers })
      .then(() => {
        localStorage.setItem("username", profile.username);
        localStorage.setItem("email", profile.email);
        setProfileMsg("Profile updated successfully!");
        setTimeout(() => setProfileMsg(""), 3000);
      })
      .catch((err) => {
        console.error(err);
        setProfileMsg("Failed to update profile.");
        setTimeout(() => setProfileMsg(""), 3000);
      });
  };

  const handlePasswordChange = () => {
    // ✅ Fill all fields check
    if (!password.old_password || !password.new_password || !password.confirm_password) {
      setPasswordMsg("Fill all fields.");
      return;
    }
    // ✅ Minimum 6 characters check
    if (password.new_password.length < 6) {
      setPasswordMsg("New password must be at least 6 characters.");
      return;
    }
    // ✅ Password match check
    if (password.new_password !== password.confirm_password) {
      setPasswordMsg("New passwords do not match.");
      return;
    }

    axios
      .post("http://127.0.0.1:8000/change-password/", {
        old_password: password.old_password,
        new_password: password.new_password,
      }, { headers })
      .then(() => {
        setPasswordMsg("Password changed successfully!");
        setPassword({ old_password: "", new_password: "", confirm_password: "" });
        setTimeout(() => setPasswordMsg(""), 3000);
      })
      .catch((err) => {
        console.error(err);
        setPasswordMsg(err.response?.data?.error || "Failed to change password.");
        setTimeout(() => setPasswordMsg(""), 3000);
      });
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.body.setAttribute("data-theme", newTheme);
  };

  return (
    <div className="settings-page">
      <div className="settings-header">
        <h2>Settings</h2>
        <p>Manage your account preferences</p>
      </div>

      {/* TABS */}
      <div className="tabs">
        <button className={activeTab === "profile" ? "tab active" : "tab"} onClick={() => setActiveTab("profile")}>Profile</button>
        <button className={activeTab === "password" ? "tab active" : "tab"} onClick={() => setActiveTab("password")}>Password</button>
        <button className={activeTab === "preferences" ? "tab active" : "tab"} onClick={() => setActiveTab("preferences")}>Preferences</button>
      </div>

      {/* PROFILE TAB */}
      {activeTab === "profile" && (
        <div className="settings-card">
          <h3>Profile Information</h3>
          <p className="card-sub">Update your name and email</p>

          <div className="form-group">
            <label>Username</label>
            <input
              type="text"
              value={profile.username}
              onChange={(e) => setProfile({ ...profile, username: e.target.value })}
              placeholder="Username"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              placeholder="Email"
            />
          </div>

          {profileMsg && (
            <p className={profileMsg.includes("success") ? "msg success" : "msg error"}>
              {profileMsg}
            </p>
          )}

          <button className="save-btn" onClick={handleProfileSave}>Save Changes</button>
        </div>
      )}

      {/* PASSWORD TAB */}
      {activeTab === "password" && (
        <div className="settings-card">
          <h3>Change Password</h3>
          <p className="card-sub">Keep your account secure</p>

          {/* ✅ Current Password + Eye Icon */}
          <div className="form-group">
            <label>Current Password</label>
            <div className="input-eye">
              <input
                type={showOld ? "text" : "password"}
                value={password.old_password}
                onChange={(e) => setPassword({ ...password, old_password: e.target.value })}
                placeholder="Current password"
              />
              <span className="eye-icon" onClick={() => setShowOld(!showOld)}>
                {showOld ? <EyeOpen /> : <EyeClosed />}
              </span>
            </div>
          </div>

          {/* ✅ New Password + Eye Icon + min 6 hint */}
          <div className="form-group">
            <label>New Password</label>
            <div className="input-eye">
              <input
                type={showNew ? "text" : "password"}
                value={password.new_password}
                onChange={(e) => setPassword({ ...password, new_password: e.target.value })}
                placeholder="New password (min 6 characters)"
              />
              <span className="eye-icon" onClick={() => setShowNew(!showNew)}>
                {showNew ? <EyeOpen /> : <EyeClosed />}
              </span>
            </div>
            {/* ✅ Character count hint */}
            {password.new_password.length > 0 && password.new_password.length < 6 && (
              <small style={{ color: "#ef4444", fontSize: "12px", marginTop: "4px", display: "block" }}>
                {6 - password.new_password.length} more characters needed
              </small>
            )}
          </div>

          {/* ✅ Confirm Password + Eye Icon */}
          <div className="form-group">
            <label>Confirm New Password</label>
            <div className="input-eye">
              <input
                type={showConfirm ? "text" : "password"}
                value={password.confirm_password}
                onChange={(e) => setPassword({ ...password, confirm_password: e.target.value })}
                placeholder="Confirm new password"
              />
              <span className="eye-icon" onClick={() => setShowConfirm(!showConfirm)}>
                {showConfirm ? <EyeOpen /> : <EyeClosed />}
              </span>
            </div>
          </div>

          {passwordMsg && (
            <p className={passwordMsg.includes("success") ? "msg success" : "msg error"}>
              {passwordMsg}
            </p>
          )}

          <button className="save-btn" onClick={handlePasswordChange}>Change Password</button>
        </div>
      )}

      {/* PREFERENCES TAB */}
      {activeTab === "preferences" && (
        <div className="settings-card">
          <h3>Preferences</h3>
          <p className="card-sub">Customize your experience</p>

          <div className="pref-row">
            <div>
              <p className="pref-title">Theme</p>
              <p className="pref-sub">Switch between dark and light mode</p>
            </div>
            <div className="toggle-wrap" onClick={toggleTheme}>
              <div className={`toggle ${theme === "light" ? "on" : ""}`}>
                <div className="toggle-knob" />
              </div>
              <span>{theme === "dark" ? "🌙 Dark" : "☀️ Light"}</span>
            </div>
          </div>

          <div className="pref-row danger-row">
            <div>
              <p className="pref-title">Logout</p>
              <p className="pref-sub">Sign out from your account</p>
            </div>
            <button className="logout-btn" onClick={handleLogout}>Logout</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Settings;