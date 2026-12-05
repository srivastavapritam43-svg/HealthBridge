
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminSystemHealth() {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastChecked, setLastChecked] = useState(null);

  const modules = [
    { name: "Doctors", table: "doctors", icon: "🩺" },
    { name: "Medicines", table: "medicines", icon: "💊" },
    { name: "Pharmacies", table: "pharmacies", icon: "🏪" },
    { name: "Social Workers", table: "social_workers", icon: "🤝" },
    { name: "Health Facilities", table: "health_facilities", icon: "🏥" },
  ];

  async function runHealthCheck() {
    setLoading(true);

    const results = await Promise.all(
      modules.map(async (module) => {
        const { error, count } = await supabase
          .from(module.table)
          .select("id", { count: "exact", head: true });

        return {
          ...module,
          status: error ? "Failed" : "Connected",
          count: error ? null : count,
          message: error ? error.message : "Database responding normally",
        };
      })
    );

    const { data: authData, error: authError } =
      await supabase.auth.getSession();

    results.unshift({
      name: "Supabase Authentication",
      icon: "🔐",
      status: authError || !authData.session ? "Check Required" : "Connected",
      count: null,
      message: authError
        ? authError.message
        : authData.session
        ? "Authenticated session available"
        : "No active session found",
    });

    setChecks(results);
    setLastChecked(new Date().toLocaleString());
    setLoading(false);
  }

  useEffect(() => {
    runHealthCheck();
  }, []);

  const connectedCount = checks.filter(
    (item) => item.status === "Connected"
  ).length;

  return (
    <section style={{ marginTop: "40px" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
        }}
      >
        <div>
          <h2>System Health Monitor</h2>
          <p>Monitor database connectivity and module availability.</p>
        </div>

        <button
          className="login-btn"
          onClick={runHealthCheck}
          disabled={loading}
        >
          {loading ? "Checking..." : "↻ Run Health Check"}
        </button>
      </div>

      {!loading && checks.length > 0 && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e5e5",
            borderRadius: "12px",
            padding: "20px",
            marginTop: "20px",
          }}
        >
          <h3>
            {connectedCount} / {checks.length} Checks Connected
          </h3>

          <div
            style={{
              height: "10px",
              background: "#eee",
              borderRadius: "20px",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${(connectedCount / checks.length) * 100}%`,
                height: "100%",
                background: "#16a34a",
                transition: "width 0.3s",
              }}
            />
          </div>
        </div>
      )}

      {loading && <p>Checking system connections...</p>}

      <div style={{ marginTop: "20px" }}>
        {checks.map((item) => (
          <div
            key={item.name}
            style={{
              background: "#fff",
              border: "1px solid #e5e5e5",
              borderRadius: "10px",
              padding: "16px",
              marginBottom: "12px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <h3 style={{ margin: "0 0 6px" }}>
                {item.icon} {item.name}
              </h3>

              <small>{item.message}</small>

              {item.count !== null && (
                <p style={{ margin: "6px 0 0" }}>
                  Total database records: {item.count}
                </p>
              )}
            </div>

            <strong
              style={{
                color:
                  item.status === "Connected"
                    ? "#15803d"
                    : "#b45309",
              }}
            >
              {item.status === "Connected" ? "● " : "● "}
              {item.status}
            </strong>
          </div>
        ))}
      </div>

      {lastChecked && (
        <small>Last checked: {lastChecked}</small>
      )}
    </section>
  );
}

export default AdminSystemHealth;
