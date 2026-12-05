
import React, { useEffect, useState } from "react";

import { supabase } from "./supabaseClient";
import { testSupabaseConnection } from "./testSupabase";
import "./App.css";

import DoctorFinder from "./pages/DoctorFinder";
import MedicineFinder from "./pages/MedicineFinder";
import SocialWorker from "./pages/SocialWorker";
import FacilityFinder from "./pages/FacilityFinder";
import AIHealthAssistant from "./pages/ai/AIHealthAssistant";

import AdminSocialWorkers from "./pages/AdminSocialWorkers";
import AdminDoctors from "./pages/AdminDoctors";
import AdminMedicines from "./pages/AdminMedicines";
import AdminPharmacies from "./pages/AdminPharmacies";
import AdminFacilities from "./pages/AdminFacilities";

import AdminDashboardStats from "./pages/AdminDashboardStats";
import AdminRecentActivity from "./pages/AdminRecentActivity";
import AdminVerificationPanel from "./pages/AdminVerificationPanel";
import AdminSystemHealth from "./pages/AdminSystemHealth";
import AdminAuditLogs from "./pages/AdminAuditLogs";
import AdminSecurityLogs from "./pages/AdminSecurityLogs";

const adminNavigation = [
  { id: "admin-dashboard", label: "Dashboard", icon: "▦" },
  { id: "admin-doctors", label: "Doctors", icon: "🩺" },
  { id: "admin-medicines", label: "Medicines", icon: "💊" },
  { id: "admin-pharmacies", label: "Pharmacies", icon: "🏪" },
  { id: "admin-social-workers", label: "Social Workers", icon: "🤝" },
  { id: "admin-facilities", label: "Facilities", icon: "🏥" },
  { id: "admin-audit-logs", label: "Audit Logs", icon: "📋" },
  { id: "admin-security-logs", label: "Security Logs", icon: "🛡️" },
];

function AdminPortal({
  currentPage,
  setCurrentPage,
  session,
  onLogout,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pageTitles = {
    "admin-dashboard": "Dashboard Overview",
    "admin-doctors": "Manage Doctors",
    "admin-medicines": "Manage Medicines",
    "admin-pharmacies": "Manage Pharmacies",
    "admin-social-workers": "Manage Social Workers",
    "admin-facilities": "Manage Healthcare Facilities",
    "admin-audit-logs": "Admin Audit Logs",
    "admin-security-logs": "Admin Security Logs",
  };

  const adminComponents = {
    "admin-doctors": <AdminDoctors />,
    "admin-medicines": <AdminMedicines />,
    "admin-pharmacies": <AdminPharmacies />,
    "admin-social-workers": <AdminSocialWorkers />,
    "admin-facilities": <AdminFacilities />,
    "admin-audit-logs": <AdminAuditLogs />,
    "admin-security-logs": <AdminSecurityLogs />,
  };

  const isDashboard = currentPage === "admin-dashboard";

  return (
    <div className="admin-layout">
      <style>{`
        .admin-layout {
          min-height: 100vh;
          display: flex;
          background: #f3f6fb;
          color: #243b53;
          font-family: inherit;
        }

        .admin-sidebar {
          width: 255px;
          min-width: 255px;
          min-height: 100vh;
          background: #153653;
          color: white;
          padding: 25px 15px;
          display: flex;
          flex-direction: column;
          box-sizing: border-box;
        }

        .admin-brand {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 5px 10px 28px;
          border-bottom: 1px solid rgba(255,255,255,.13);
        }

        .admin-brand-icon {
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #0e9f91;
          color: white;
          font-size: 24px;
          font-weight: 900;
        }

        .admin-brand-name {
          font-size: 19px;
          font-weight: 850;
          color: white;
        }

        .admin-brand-name span {
          color: #49d6c2;
        }

        .admin-brand small {
          display: block;
          margin-top: 3px;
          color: #b8c9d9;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .admin-menu-label {
          padding: 25px 12px 12px;
          color: #8fa9bd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        .admin-nav {
          display: grid;
          gap: 6px;
        }

        .admin-nav-button {
          display: flex;
          align-items: center;
          gap: 12px;
          width: 100%;
          padding: 12px 13px;
          border: 0;
          border-radius: 10px;
          background: transparent;
          color: #d3e0eb;
          text-align: left;
          font-size: 13px;
          font-weight: 650;
          cursor: pointer;
          transition: .2s ease;
        }

        .admin-nav-button:hover {
          background: rgba(255,255,255,.09);
          color: white;
        }

        .admin-nav-button.active {
          background: #0e9f91;
          color: white;
          box-shadow: 0 5px 14px rgba(0,0,0,.12);
        }

        .admin-nav-icon {
          width: 23px;
          text-align: center;
          font-size: 16px;
        }

        .admin-sidebar-bottom {
          margin-top: auto;
          padding-top: 25px;
        }

        .admin-sidebar-user {
          padding: 13px;
          margin-bottom: 12px;
          border-radius: 12px;
          background: rgba(255,255,255,.08);
          overflow-wrap: anywhere;
        }

        .admin-sidebar-user small {
          display: block;
          color: #9eb5c9;
          font-size: 10px;
          margin-bottom: 5px;
        }

        .admin-sidebar-user strong {
          color: white;
          font-size: 12px;
        }

        .admin-logout {
          width: 100%;
          padding: 12px;
          border: 1px solid rgba(255,255,255,.2);
          border-radius: 10px;
          background: transparent;
          color: white;
          cursor: pointer;
          font-weight: 750;
        }

        .admin-logout:hover {
          background: rgba(255,255,255,.1);
        }

        .admin-main {
          min-width: 0;
          flex: 1;
          padding: 28px 35px 50px;
        }

        .admin-topbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid #e1e8f0;
        }

        .admin-topbar h1 {
          margin: 0;
          color: #153653;
          font-size: 25px;
          font-weight: 850;
        }

        .admin-topbar p {
          margin: 6px 0 0;
          color: #8292a5;
          font-size: 12px;
        }

        .admin-topbar-right {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .admin-secure-label {
          padding: 9px 12px;
          border-radius: 30px;
          background: #e6f7f2;
          color: #087f70;
          font-size: 11px;
          font-weight: 800;
        }

        .admin-avatar {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #e8eaff;
          color: #6554b8;
          font-weight: 850;
        }

        .admin-welcome {
          padding: 28px;
          margin-bottom: 25px;
          border-radius: 17px;
          color: white;
          background: linear-gradient(120deg,#153e65,#087f79);
          box-shadow: 0 12px 28px rgba(21,62,101,.13);
        }

        .admin-welcome span {
          color: #b8f4e9;
          font-size: 10px;
          font-weight: 850;
          letter-spacing: 1.8px;
        }

        .admin-welcome h2 {
          margin: 10px 0 8px;
          color: white;
          font-size: 27px;
        }

        .admin-welcome p {
          margin: 0;
          color: #e1f3f2;
          font-size: 13px;
        }

        .admin-section-title {
          margin: 30px 0 17px;
          color: #153653;
          font-size: 19px;
          font-weight: 850;
        }

        .admin-management-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 16px;
        }

        .admin-management-card {
          padding: 20px;
          border: 1px solid #e4eaf1;
          border-radius: 15px;
          background: white;
          box-shadow: 0 5px 17px rgba(21,62,101,.035);
          transition: .2s ease;
        }

        .admin-management-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 24px rgba(21,62,101,.09);
        }

        .admin-management-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          margin-bottom: 14px;
          border-radius: 13px;
          background: #eaf6f5;
          font-size: 23px;
        }

        .admin-management-card h3 {
          margin: 0 0 8px;
          color: #153653;
          font-size: 15px;
        }

        .admin-management-card p {
          min-height: 36px;
          margin: 0 0 15px;
          color: #8493a5;
          font-size: 12px;
          line-height: 1.6;
        }

        .admin-open-button {
          width: 100%;
          padding: 10px 12px;
          border: 0;
          border-radius: 9px;
          background: #e9f7f5;
          color: #087f79;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .admin-open-button:hover {
          background: #0e9f91;
          color: white;
        }

        .admin-content-panel {
          min-width: 0;
          padding: 20px;
          border: 1px solid #e5ebf2;
          border-radius: 15px;
          background: white;
          box-shadow: 0 5px 18px rgba(21,62,101,.035);
        }

        .admin-back-button {
          margin-bottom: 18px;
          padding: 9px 14px;
          border: 1px solid #dce5ee;
          border-radius: 9px;
          background: white;
          color: #153e65;
          font-weight: 750;
          cursor: pointer;
        }

        .admin-mobile-menu {
          display: none;
          padding: 9px 12px;
          border: 0;
          border-radius: 8px;
          background: #153653;
          color: white;
          font-size: 18px;
          cursor: pointer;
        }

        @media(max-width: 1050px) {
          .admin-management-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .admin-main {
            padding: 25px 22px 40px;
          }
        }

        @media(max-width: 760px) {
          .admin-sidebar {
            position: fixed;
            z-index: 1000;
            top: 0;
            bottom: 0;
            left: 0;
            width: 270px;
            min-width: 270px;
            overflow-y: auto;
            transform: translateX(-100%);
            transition: transform .25s ease;
          }

          .admin-sidebar.open {
            transform: translateX(0);
          }

          .admin-mobile-menu {
            display: block;
          }

          .admin-main {
            width: 100%;
            padding: 18px 14px 35px;
          }

          .admin-topbar {
            align-items: flex-start;
          }

          .admin-topbar h1 {
            font-size: 19px;
          }

          .admin-secure-label {
            display: none;
          }

          .admin-welcome {
            padding: 22px;
          }

          .admin-welcome h2 {
            font-size: 22px;
          }
        }

        @media(max-width: 520px) {
          .admin-management-grid {
            grid-template-columns: 1fr;
          }

          .admin-topbar-right {
            gap: 7px;
          }

          .admin-avatar {
            width: 34px;
            height: 34px;
          }

          .admin-content-panel {
            padding: 12px;
          }
        }
      `}</style>

      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <div className="admin-brand">
          <div className="admin-brand-icon">✚</div>
          <div>
            <div className="admin-brand-name">
              Health<span>Bridge</span>
            </div>
            <small>ADMINISTRATION</small>
          </div>
        </div>

        <div className="admin-menu-label">MAIN MENU</div>

        <nav className="admin-nav">
          {adminNavigation.map((item) => (
            <button
              key={item.id}
              className={`admin-nav-button ${
                currentPage === item.id ? "active" : ""
              }`}
              onClick={() => {
                setCurrentPage(item.id);
                setSidebarOpen(false);
              }}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <div className="admin-sidebar-user">
            <small>LOGGED IN AS</small>
            <strong>{session?.user?.email || "Administrator"}</strong>
          </div>

          <button className="admin-logout" onClick={onLogout}>
            ↪ Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <button
              className="admin-mobile-menu"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Toggle admin menu"
            >
              ☰
            </button>

            <div>
              <h1>{pageTitles[currentPage] || "Admin Portal"}</h1>
              <p>HealthBridge Administration Panel</p>
            </div>
          </div>

          <div className="admin-topbar-right">
            <span className="admin-secure-label">● Secure Admin</span>
            <div className="admin-avatar">A</div>
          </div>
        </header>

        {isDashboard ? (
          <>
            <section className="admin-welcome">
              <span>ADMIN CONTROL CENTER</span>
              <h2>Welcome to HealthBridge 👋</h2>
              <p>
                Manage healthcare records, monitor activities and
                maintain platform operations from one place.
              </p>
            </section>

            <AdminDashboardStats />

            <h2 className="admin-section-title">
              Recent Activity
            </h2>
            <div className="admin-content-panel">
              <AdminRecentActivity />
            </div>

            <h2 className="admin-section-title">
              Verification Overview
            </h2>
            <div className="admin-content-panel">
              <AdminVerificationPanel />
            </div>

            <h2 className="admin-section-title">
              System Health
            </h2>
            <div className="admin-content-panel">
              <AdminSystemHealth />
            </div>

            <h2 className="admin-section-title">
              Management Modules
            </h2>

            <div className="admin-management-grid">
              {[
                {
                  icon: "🩺",
                  title: "Manage Doctors",
                  description: "Review and manage doctor records.",
                  page: "admin-doctors",
                },
                {
                  icon: "💊",
                  title: "Manage Medicines",
                  description: "Manage medicine information.",
                  page: "admin-medicines",
                },
                {
                  icon: "🏪",
                  title: "Manage Pharmacies",
                  description: "Review pharmacy records.",
                  page: "admin-pharmacies",
                },
                {
                  icon: "🤝",
                  title: "Social Workers",
                  description: "Manage appointed social workers.",
                  page: "admin-social-workers",
                },
                {
                  icon: "🏥",
                  title: "Manage Facilities",
                  description: "Manage hospitals and clinics.",
                  page: "admin-facilities",
                },
                {
                  icon: "🛡️",
                  title: "Security Logs",
                  description: "Review administrator security events.",
                  page: "admin-security-logs",
                },
              ].map((card) => (
                <div className="admin-management-card" key={card.page}>
                  <div className="admin-management-icon">
                    {card.icon}
                  </div>
                  <h3>{card.title}</h3>
                  <p>{card.description}</p>
                  <button
                    className="admin-open-button"
                    onClick={() => setCurrentPage(card.page)}
                  >
                    Open Module →
                  </button>
                </div>
              ))}
            </div>

            <h2 className="admin-section-title">
              Audit & Security Monitoring
            </h2>
            <div className="admin-content-panel">
              <AdminAuditLogs />
            </div>
          </>
        ) : (
          <>
            <button
              className="admin-back-button"
              onClick={() => setCurrentPage("admin-dashboard")}
            >
              ← Back to Dashboard
            </button>

            <div className="admin-content-panel">
              {adminComponents[currentPage] || (
                <p>Page not found.</p>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState("");

  async function logSecurityEvent({
    user_id,
    event_type,
    email,
    description,
  }) {
    try {
      const { error } = await supabase
        .from("admin_security_logs")
        .insert({
          user_id,
          event_type,
          email,
          description,
        });

      if (error) {
        console.error("Security log error:", error.message);
      }
    } catch (error) {
      console.error("Security logging failed:", error);
    }
  }

  async function logFailedAdminLogin(failedEmail) {
    try {
      const { error } = await supabase.functions.invoke(
        "log-admin-login-failure",
        {
          body: {
            email: failedEmail.trim().toLowerCase(),
          },
        }
      );

      if (error) {
        console.error(
          "Failed login logging error:",
          error.message
        );
      }
    } catch (error) {
      console.error("Failed login logging request failed:", error);
    }
  }

  useEffect(() => {
    testSupabaseConnection();

    async function checkExistingSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error || !data.session) {
        setAuthLoading(false);
        return;
      }

      setSession(data.session);

      const { data: adminStatus, error: adminError } =
        await supabase.rpc("is_admin");

      const authorized = !adminError && adminStatus === true;

      setIsAdmin(authorized);

      if (!authorized) {
        await logSecurityEvent({
          user_id: data.session.user.id,
          event_type: "UNAUTHORIZED_ACCESS",
          email: data.session.user.email,
          description:
            "Non-admin account attempted to access admin session.",
        });

        await supabase.auth.signOut();
        setSession(null);
        setIsAdmin(false);
      } else {
        setCurrentPage("admin-dashboard");
      }

      setAuthLoading(false);
    }

    checkExistingSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);

      if (!newSession) {
        setIsAdmin(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleAdminLogin(e) {
    e.preventDefault();
    setLoginError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setLoginError("Please enter your email and password.");
      return;
    }

    setLoginLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

    if (error) {
      await logFailedAdminLogin(normalizedEmail);
      setLoginError(error.message);
      setPassword("");
      setLoginLoading(false);
      return;
    }

    const { data: adminStatus, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError || adminStatus !== true) {
      await logSecurityEvent({
        user_id: data.user.id,
        event_type: "UNAUTHORIZED_ACCESS",
        email: data.user.email,
        description:
          "Successful authentication, but account is not an authorized admin.",
      });

      await supabase.auth.signOut();

      setLoginError("Access denied. This account is not an Admin.");
      setPassword("");
      setLoginLoading(false);
      return;
    }

    await logSecurityEvent({
      user_id: data.user.id,
      event_type: "LOGIN_SUCCESS",
      email: data.user.email,
      description: "Admin successfully logged in.",
    });

    setSession(data.session);
    setIsAdmin(true);
    setPassword("");
    setCurrentPage("admin-dashboard");
    setLoginLoading(false);
  }

  async function handleAdminLogout() {
    const currentUser = session?.user;

    if (currentUser) {
      await logSecurityEvent({
        user_id: currentUser.id,
        event_type: "LOGOUT",
        email: currentUser.email,
        description: "Admin successfully logged out.",
      });
    }

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert("Logout failed: " + error.message);
      return;
    }

    setSession(null);
    setIsAdmin(false);
    setCurrentPage("home");
  }

  const services = [
    {
      title: "Find a Doctor",
      description: "Find doctors and healthcare professionals near you.",
      page: "doctor",
      icon: "🩺",
    },
    {
      title: "Medicine & Pharmacy",
      description: "Search medicines and discover nearby pharmacies.",
      page: "medicine",
      icon: "💊",
    },
    {
      title: "Social Worker Network",
      description: "Connect with our appointed social workers.",
      page: "worker",
      icon: "🤝",
    },
    {
      title: "Clinics & Hospitals",
      description: "Discover clinics, hospitals and diagnostic centres.",
      page: "facility",
      icon: "🏥",
    },
    {
      title: "AI Health Assistant",
      description:
        "Describe your health concerns and explore healthcare support.",
      page: "ai-assistant",
      icon: "🤖",
    },
  ];

  if (authLoading) {
    return (
      <div className="website" style={{ padding: "50px", textAlign: "center" }}>
        <h2>Loading HealthBridge...</h2>
      </div>
    );
  }

  const adminPages = adminNavigation.map((item) => item.id);

  if (adminPages.includes(currentPage)) {
    if (!session || !isAdmin) {
      return (
        <div className="website" style={{ padding: "40px" }}>
          <h1>Access Denied</h1>
          <p>Only authorized administrators can access this page.</p>
          <button
            className="login-btn"
            onClick={() => setCurrentPage("home")}
          >
            Back to Home
          </button>
        </div>
      );
    }

    return (
      <AdminPortal
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        session={session}
        onLogout={handleAdminLogout}
      />
    );
  }

  if (currentPage === "admin-login") {
    return (
      <div
        className="website"
        style={{
          minHeight: "100vh",
          padding: "30px",
          background: "#f3f6fb",
        }}
      >
        <button
          className="login-btn"
          onClick={() => {
            setLoginError("");
            setCurrentPage("home");
          }}
        >
          ← Back to Home
        </button>

        <div
          style={{
            maxWidth: "430px",
            margin: "70px auto",
            padding: "32px",
            border: "1px solid #e2eaf1",
            borderRadius: "18px",
            background: "#fff",
            boxShadow: "0 15px 40px rgba(21,62,101,.09)",
          }}
        >
          <div style={{ fontSize: "34px", color: "#0e9f91" }}>✚</div>
          <h1 style={{ color: "#153e65" }}>Admin Login</h1>
          <p style={{ color: "#8292a5" }}>
            Sign in to manage HealthBridge.
          </p>

          <form onSubmit={handleAdminLogin}>
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter admin email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "13px",
                margin: "10px 0 20px",
                boxSizing: "border-box",
                border: "1px solid #dce5ee",
                borderRadius: "9px",
              }}
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter admin password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              style={{
                display: "block",
                width: "100%",
                padding: "13px",
                margin: "10px 0 20px",
                boxSizing: "border-box",
                border: "1px solid #dce5ee",
                borderRadius: "9px",
              }}
            />

            {loginError && (
              <p style={{ color: "#c0392b", fontSize: "13px" }}>
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="login-btn"
              disabled={loginLoading}
              style={{ width: "100%" }}
            >
              {loginLoading ? "Checking..." : "Login as Admin"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (currentPage === "doctor") {
    return (
      <div className="website">
        <button className="login-btn" onClick={() => setCurrentPage("home")}>
          ← Back to Home
        </button>
        <DoctorFinder />
      </div>
    );
  }

  if (currentPage === "medicine") {
    return (
      <div className="website">
        <button className="login-btn" onClick={() => setCurrentPage("home")}>
          ← Back to Home
        </button>
        <MedicineFinder />
      </div>
    );
  }

  if (currentPage === "worker") {
    return (
      <div className="website">
        <button className="login-btn" onClick={() => setCurrentPage("home")}>
          ← Back to Home
        </button>
        <SocialWorker />
      </div>
    );
  }

  if (currentPage === "facility") {
    return (
      <div className="website">
        <button className="login-btn" onClick={() => setCurrentPage("home")}>
          ← Back to Home
        </button>
        <FacilityFinder />
      </div>
    );
  }

  if (currentPage === "ai-assistant") {
    return (
      <div className="website">
        <button
          className="login-btn"
          onClick={() => setCurrentPage("home")}
        >
          ← Back to Home
        </button>
        <AIHealthAssistant />
      </div>
    );
  }

  return (
    <div className="website">
      <header className="navbar">
        <a href="#" className="logo" onClick={() => setCurrentPage("home")}>
          <span className="logo-icon">✚</span>
          Health<span>Bridge</span>
        </a>

        <nav>
          <a href="#home">Home</a>
          <a href="#services">Services</a>
          <a href="#about">About</a>
        </nav>

        <button
          className="login-btn"
          onClick={() => setCurrentPage("admin-login")}
        >
          Admin Login
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="eyebrow">YOUR HEALTHCARE PARTNER</span>
            <h1>
              Healthcare Made
              <br />
              Accessible <span>Across India</span>
            </h1>
            <p>
              Find doctors, medicines, pharmacies, clinics, hospitals and
              social support in one place. Making healthcare accessible
              for everyone.
            </p>
            <div className="search-box">
              <span>📍</span>
              <input
                type="text"
                placeholder="Enter your city, area or PIN code"
              />
              <button>Search</button>
            </div>
            <small>
              Currently building location search for all of India.
            </small>
          </div>

          <div className="hero-art">
            <div className="medical-circle">
              <span className="medical-cross">✚</span>
              <span className="medical-text">Your Health Matters</span>
              <div className="floating-icon one">🩺</div>
              <div className="floating-icon two">💊</div>
              <div className="floating-icon three">❤️</div>
            </div>
          </div>
        </section>

        <section className="services" id="services">
          <div className="section-heading">
            <span className="eyebrow">WHAT WE OFFER</span>
            <h2>Healthcare Services</h2>
            <p>
              Everything you need for better healthcare access,
              all in one platform.
            </p>
          </div>

          <div className="service-grid">
            {services.map((service) => (
              <div
                className="service-card"
                key={service.page}
                onClick={() => setCurrentPage(service.page)}
                style={{ cursor: "pointer" }}
              >
                <div className="service-icon">{service.icon}</div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <a
                  href="#services"
                  onClick={(event) => {
                    event.preventDefault();
                    setCurrentPage(service.page);
                  }}
                >
                  Explore Now →
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="about" id="about">
          <span className="eyebrow">ABOUT US</span>
          <h2>Healthcare for Everyone</h2>
          <p>
            Our mission is to make healthcare information and support
            easier to access across India by connecting people with
            doctors, pharmacies, medicines, clinics, hospitals and social
            workers.
          </p>
        </section>
      </main>

      <footer>
        <div className="logo">
          <span className="logo-icon">✚</span>
          Health<span>Bridge</span>
        </div>
        <p>Your Healthcare, One Platform.</p>
        <button
          className="login-btn"
          onClick={() => setCurrentPage("admin-login")}
        >
          Admin Login
        </button>
        <small>© 2026 HealthBridge. All rights reserved.</small>
        <p
          style={{
            marginTop: "15px",
            fontSize: "15px",
            color: "#ffffff",
            textAlign: "center",
            fontWeight: "500",
          }}
        >
          Designed & Developed by{" "}
          <strong style={{ color: "#c084fc", fontWeight: "800" }}>
            PRITAM SRIVASTAVA
          </strong>
        </p>
      </footer>
    </div>
  );
}

export default App;
