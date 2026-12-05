
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminSecurityLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("ALL");

  async function fetchLogs() {
    setLoading(true);
    setError("");

    let query = supabase
      .from("admin_security_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);

    if (filter !== "ALL") {
      query = query.eq("event_type", filter);
    }

    const { data, error } = await query;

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
  }, [filter]);

  function formatDate(date) {
    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "medium",
    });
  }

  function getEventColor(event) {
    switch (event) {
      case "LOGIN_SUCCESS":
        return "#15803d";
      case "LOGOUT":
        return "#1d4ed8";
      case "LOGIN_FAILED":
        return "#dc2626";
      case "UNAUTHORIZED_ACCESS":
        return "#c2410c";
      default:
        return "#555";
    }
  }

  return (
    <section style={{ marginTop: "35px" }}>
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
          <h2>Admin Security Logs</h2>
          <p>Monitor administrator login and security activities.</p>
        </div>

        <button
          className="login-btn"
          onClick={fetchLogs}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Logs"}
        </button>
      </div>

      <div style={{ margin: "20px 0" }}>
        <label style={{ marginRight: "10px" }}>
          Filter events:
        </label>

        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          style={{
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid #ddd",
          }}
        >
          <option value="ALL">All Events</option>
          <option value="LOGIN_SUCCESS">Successful Login</option>
          <option value="LOGOUT">Logout</option>
          <option value="LOGIN_FAILED">Failed Login</option>
          <option value="UNAUTHORIZED_ACCESS">
            Unauthorized Access
          </option>
        </select>
      </div>

      {error && (
        <p style={{ color: "#dc2626" }}>
          Error: {error}
        </p>
      )}

      {loading && <p>Loading security history...</p>}

      {!loading && !error && (
        <div
          style={{
            background: "#fff",
            border: "1px solid #e5e5e5",
            borderRadius: "12px",
            overflowX: "auto",
          }}
        >
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "750px",
            }}
          >
            <thead>
              <tr style={{ background: "#f5f5f5" }}>
                {[
                  "Event",
                  "Email",
                  "User ID",
                  "Description",
                  "Date & Time",
                ].map((heading) => (
                  <th
                    key={heading}
                    style={{
                      padding: "14px",
                      textAlign: "left",
                      borderBottom: "1px solid #ddd",
                    }}
                  >
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {logs.map((log) => (
                <tr key={log.id}>
                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <strong style={{ color: getEventColor(log.event_type) }}>
                      {log.event_type}
                    </strong>
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {log.email || "Unknown"}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <small>{log.user_id || "N/A"}</small>
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    {log.description || "No description"}
                  </td>

                  <td style={{ padding: "14px", borderBottom: "1px solid #eee" }}>
                    <small>{formatDate(log.created_at)}</small>
                  </td>
                </tr>
              ))}

              {logs.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    style={{ padding: "25px", textAlign: "center" }}
                  >
                    No security events found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <p style={{ marginTop: "12px", color: "#666" }}>
        Showing up to 200 latest security events.
      </p>
    </section>
  );
}

export default AdminSecurityLogs;
