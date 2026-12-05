
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminAuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchLogs() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("admin_audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      setError(error.message);
      setLogs([]);
    } else {
      setLogs(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    fetchLogs();
  }, []);

  function formatDate(date) {
    if (!date) return "Unknown";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "medium",
    });
  }

  function getActionColor(action) {
    if (action === "INSERT") return "#15803d";
    if (action === "UPDATE") return "#1d4ed8";
    if (action === "DELETE") return "#dc2626";
    return "#555";
  }

  return (
    <section style={{ marginTop: "30px" }}>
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
          <h2>Admin Audit Logs</h2>
          <p>Track database changes and admin activity.</p>
        </div>

        <button
          className="login-btn"
          onClick={fetchLogs}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Logs"}
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "15px",
          flexWrap: "wrap",
          margin: "20px 0",
        }}
      >
        <div style={cardStyle}>
          <h3>{logs.length}</h3>
          <p>Total Recent Logs</p>
        </div>

        <div style={cardStyle}>
          <h3>{logs.filter((log) => log.action === "INSERT").length}</h3>
          <p>New Records</p>
        </div>

        <div style={cardStyle}>
          <h3>{logs.filter((log) => log.action === "UPDATE").length}</h3>
          <p>Updated Records</p>
        </div>

        <div style={cardStyle}>
          <h3>{logs.filter((log) => log.action === "DELETE").length}</h3>
          <p>Deleted Records</p>
        </div>
      </div>

      {error && (
        <p style={{ color: "#dc2626" }}>
          Error loading audit logs: {error}
        </p>
      )}

      {loading && <p>Loading audit history...</p>}

      {!loading && !error && logs.length === 0 && (
        <div style={emptyStyle}>
          <h3>No Audit Records Yet</h3>
          <p>
            Database changes will appear here when records are
            added, updated or deleted.
          </p>
        </div>
      )}

      {!loading &&
        logs.map((log) => (
          <div key={log.id} style={logStyle}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 8px" }}>
                  {log.table_name.replaceAll("_", " ").toUpperCase()}
                </h3>

                <span
                  style={{
                    color: getActionColor(log.action),
                    fontWeight: "bold",
                  }}
                >
                  {log.action}
                </span>
              </div>

              <small>{formatDate(log.created_at)}</small>
            </div>

            <p style={{ margin: "12px 0 5px" }}>
              <strong>Record ID:</strong>{" "}
              {log.record_id || "Not available"}
            </p>

            <p style={{ margin: "5px 0" }}>
              <strong>Admin User ID:</strong>{" "}
              {log.actor_user_id || "Not available"}
            </p>

            {log.details && (
              <details style={{ marginTop: "12px" }}>
                <summary style={{ cursor: "pointer" }}>
                  View Record Details
                </summary>

                <pre
                  style={{
                    background: "#f5f5f5",
                    padding: "12px",
                    borderRadius: "8px",
                    overflowX: "auto",
                    fontSize: "12px",
                    whiteSpace: "pre-wrap",
                  }}
                >
                  {JSON.stringify(log.details, null, 2)}
                </pre>
              </details>
            )}
          </div>
        ))}
    </section>
  );
}

const cardStyle = {
  background: "#fff",
  border: "1px solid #e5e5e5",
  borderRadius: "10px",
  padding: "16px 20px",
  minWidth: "130px",
  flex: "1",
};

const logStyle = {
  background: "#fff",
  border: "1px solid #e5e5e5",
  borderRadius: "10px",
  padding: "18px",
  marginBottom: "12px",
};

const emptyStyle = {
  background: "#fff",
  border: "1px solid #e5e5e5",
  borderRadius: "10px",
  padding: "25px",
  textAlign: "center",
};

export default AdminAuditLogs;
