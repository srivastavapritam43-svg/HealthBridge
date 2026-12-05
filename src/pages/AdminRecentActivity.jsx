
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminRecentActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadActivities() {
    setLoading(true);
    setError("");

    try {
      const tables = [
        { table: "doctors", label: "Doctor", icon: "🩺" },
        { table: "medicines", label: "Medicine", icon: "💊" },
        { table: "pharmacies", label: "Pharmacy", icon: "🏪" },
        { table: "social_workers", label: "Social Worker", icon: "🤝" },
        { table: "health_facilities", label: "Facility", icon: "🏥" },
      ];

      const results = await Promise.all(
        tables.map(async (item) => {
          const { data, error } = await supabase
            .from(item.table)
            .select("*")
            .order("created_at", { ascending: false })
            .limit(5);

          if (error) throw new Error(item.label + ": " + error.message);

          return (data || []).map((record) => ({
            id: record.id,
            name: record.name || "Unnamed Record",
            type: item.label,
            icon: item.icon,
            created_at: record.created_at,
            status:
              record.verification_status ||
              (record.is_verified === true
                ? "Verified"
                : record.is_verified === false
                  ? "Unverified"
                  : record.is_active === false
                    ? "Inactive"
                    : "Active"),
          }));
        })
      );

      const combined = results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.created_at || 0) - new Date(a.created_at || 0)
        )
        .slice(0, 15);

      setActivities(combined);
    } catch (err) {
      setError(err.message || "Unable to load recent activity.");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadActivities();
  }, []);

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
          <h2>Recent Activity</h2>
          <p>Latest records added to HealthBridge.</p>
        </div>

        <button
          className="login-btn"
          onClick={loadActivities}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Activity"}
        </button>
      </div>

      {loading && <p>Loading recent activity...</p>}

      {error && (
        <p style={{ color: "red", marginTop: "15px" }}>
          {error}
        </p>
      )}

      {!loading && !error && activities.length === 0 && (
        <p>No recent records found.</p>
      )}

      {!loading && !error && activities.length > 0 && (
        <div
          style={{
            marginTop: "20px",
            background: "#fff",
            border: "1px solid #e5e5e5",
            borderRadius: "12px",
            overflow: "hidden",
          }}
        >
          {activities.map((activity) => (
            <div
              key={activity.type + activity.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "15px",
                padding: "16px",
                borderBottom: "1px solid #eee",
                flexWrap: "wrap",
              }}
            >
              <span style={{ fontSize: "25px" }}>
                {activity.icon}
              </span>

              <div style={{ flex: 1, minWidth: "150px" }}>
                <strong>{activity.name}</strong>
                <p style={{ margin: "5px 0", color: "#666" }}>
                  {activity.type}
                </p>
              </div>

              <div style={{ textAlign: "right" }}>
                <small style={{ color: "#666" }}>
                  {activity.created_at
                    ? new Date(activity.created_at).toLocaleString()
                    : "Date unavailable"}
                </small>
                <p style={{ margin: "5px 0", fontSize: "13px" }}>
                  {activity.status}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminRecentActivity;
