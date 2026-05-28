import React, { useState } from "react";
import { useNavigate, Outlet, useLocation } from "react-router-dom";
import "./Layout.css";

function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutPopup, setShowLogoutPopup] = useState(false); // ✅ popup state

  const menu = [
    { name: "Dashboard",    path: "/dashboard",  icon: "⊞" },
    { name: "Expenses",     path: "/expenses",   icon: "₹" },
    { name: "Monthly View", path: "/monthly",    icon: "◷" },
    { name: "Categories",   path: "/categories", icon: "◈" },
    { name: "Search",       path: "/search",     icon: "⌕" },
    { name: "AI Assistant", path: "/ai",         icon: "◎" },
    { name: "Accounts",     path: "/account",    icon: "⬡" },
    { name: "Settings",     path: "/settings",   icon: "⚙" },
  ];

  const closeSidebar = () => setSidebarOpen(false);

  const username = localStorage.getItem("username") || "User";
  const email = localStorage.getItem("email") || "";
  const initials = username.slice(0, 2).toUpperCase();

  const confirmLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="layout">

      {/* ── MOBILE TOP BAR ── */}
      <header className="mobile-topbar">
        <button
          className={`hamburger ${sidebarOpen ? "open" : ""}`}
          onClick={() => setSidebarOpen(true)}
          aria-label="Open menu"
        >
          <span /><span /><span />
        </button>
        <div className="topbar-logo">
          <div className="logo-box">E</div>
          <span>ExpenseRecord</span>
        </div>
        <div className="topbar-spacer" />
      </header>

      {/* ── OVERLAY ── */}
      <div
        className={`sidebar-overlay ${sidebarOpen ? "visible" : ""}`}
        onClick={closeSidebar}
      />

      {/* ── SIDEBAR ── */}
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="sidebar-logo">
          <div className="logo-box">E</div>
          <span>ExpenseRecord</span>
          <button className="sidebar-close" onClick={closeSidebar}>✕</button>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-section-label">Main</p>
          <ul className="menu">
            {menu.slice(0, 5).map((item) => (
              <li
                key={item.path}
                className={location.pathname === item.path ? "active" : ""}
                onClick={() => { navigate(item.path); closeSidebar(); }}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.name}</span>
                {location.pathname === item.path && <span className="active-dot" />}
              </li>
            ))}
          </ul>

          <p className="nav-section-label">Tools</p>
          <ul className="menu">
            {menu.slice(5).map((item) => (
              <li
                key={item.path}
                className={location.pathname === item.path ? "active" : ""}
                onClick={() => { navigate(item.path); closeSidebar(); }}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.name}</span>
                {location.pathname === item.path && <span className="active-dot" />}
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar-profile">
          <div className="profile-row">
            <div className="avatar">{initials}</div>
            <div className="profile-info">
              <p className="profile-name">{username}</p>
              <span className="profile-email">{email || "signed in"}</span>
            </div>
          </div>
          <div className="profile-actions">
            <button className="profile-btn" onClick={() => { navigate("/settings"); closeSidebar(); }}>
              ⚙ Settings
            </button>
            {/* ✅ Logout button — popup திறக்கும் */}
            <button className="profile-btn logout" onClick={() => setShowLogoutPopup(true)}>
              Logout
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className="main">
        <Outlet />
      </main>

      {/* ✅ CUSTOM LOGOUT POPUP */}
      {showLogoutPopup && (
        <div className="logout-overlay" onClick={() => setShowLogoutPopup(false)}>
          <div className="logout-popup" onClick={(e) => e.stopPropagation()}>

            {/* Icon */}
            <div className="logout-icon">
              <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </div>

            {/* Text */}
            <h3 className="logout-title">Sign out?</h3>
            <p className="logout-sub">
              You're signed in as <strong>{username}</strong>.<br />
              Are you sure you want to logout?
            </p>

            {/* Buttons */}
            <div className="logout-btns">
              <button className="logout-cancel" onClick={() => setShowLogoutPopup(false)}>
                Cancel
              </button>
              <button className="logout-confirm" onClick={confirmLogout}>
                Yes, Logout
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

export default Layout;