
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminVerificationPanel() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadPendingRecords() {
    setLoading(true);
    setError("");

    try {
      const tables = [
        {
          table: "doctors",
          label: "Doctor",
          icon: "🩺",
          filterColumn: "is_verified",
          filterValue: false,
        },
        {
          table: "pharmacies",
          label: "Pharmacy",
          icon: "🏪",
          filterColumn: "is_verified",
          filterValue: false,
        },
        {
          table: "health_facilities",
          label: "Facility",
          icon: "🏥",
          filterColumn: "verification_status",
          filterValue: "unverified",
        },
        {
          table: "health_facilities",
          label: "Facility",
          icon: "🏥",
          filterColumn: "verification_status",
          filterValue: "pending",
        },
      ];

      const results = await Promise.all(
        tables.map(async (item) => {
          const { data, error } = await supabase
            .from(item.table)
            .select("id, name, created_at, is_active")
            .eq(item.filterColumn, item.filterValue)
            .order("created_at", { ascending: false })
            .limit(50);

          if (error) {
            throw new Error(item.label + ": " + error.message);
          }

          return (data || []).map((record) => ({
            ...record,
            type: item.label,
            icon: item.icon,
            sourceTable: item.table,
            status: item.filterValue === "pending"
              ? "Pending"
              : "Unverified",
          }));
        })
      );

      const combined = results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.created_at || 0) -
            new Date(a.created_at || 0)
        );

      setRecords(combined);
    } catch (err) {
      setError(err.message || "Unable to load verification records.");
    }

    setLoading(false);
  }

  async function verifyRecord(record) {
    const confirmed = window.confirm(
      `Have you independently checked the identity and details of ${record.name}?`
    );

    if (!confirmed) return;

    const updates =
      record.sourceTable === "health_facilities"
        ? {
            verification_status: "verified",
            last_verified_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }
        : {
            is_verified: true,
            last_verified_at: new Date().toISOString(),
          };

    const { error } = await supabase
      .from(record.sourceTable)
      .update(updates)
      .eq("id", record.id);

    if (error) {
      alert("Verification failed: " + error.message);
    } else {
      alert("Record verified successfully.");
      await loadPendingRecords();
    }
  }

  useEffect(() => {
    loadPendingRecords();
  }, []);

  const doctorCount = records.filter(
    (record) => record.type === "Doctor"
  ).length;

  const pharmacyCount = records.filter(
    (record) => record.type === "Pharmacy"
  ).length;

  const facilityCount = records.filter(
    (record) => record.type === "Facility"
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
          <h2>Pending Verification</h2>
          <p>Review records before approving them for public display.</p>
        </div>

        <button
          className="login-btn"
          onClick={loadPendingRecords}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh"}
        </button>
      </div>

      {!loading && !error && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "15px",
            marginTop: "20px",
          }}
        >
          {[
            ["Doctors", doctorCount, "🩺"],
            ["Pharmacies", pharmacyCount, "🏪"],
            ["Facilities", facilityCount, "🏥"],
            ["Total Pending", records.length, "⏳"],
          ].map(([label, value, icon]) => (
            <div
              key={label}
              style={{
                background: "#fff",
                border: "1px solid #e5e5e5",
                borderRadius: "10px",
                padding: "18px",
              }}
            >
              <div style={{ fontSize: "25px" }}>{icon}</div>
              <p>{label}</p>
              <h2 style={{ margin: 0 }}>{value}</h2>
            </div>
          ))}
        </div>
      )}

      {loading && <p>Loading verification records...</p>}

      {error && (
        <p style={{ color: "red" }}>
          Verification error: {error}
        </p>
      )}

      {!loading && !error && records.length === 0 && (
        <p style={{ marginTop: "20px" }}>
          No pending verification records found.
        </p>
      )}

      {!loading && !error && records.length > 0 && (
        <div style={{ marginTop: "20px" }}>
          {records.map((record) => (
            <div
              key={record.sourceTable + record.id}
              style={{
                background: "#fff",
                border: "1px solid #e5e5e5",
                borderRadius: "10px",
                padding: "18px",
                marginBottom: "12px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "15px",
                flexWrap: "wrap",
              }}
            >
              <div>
                <h3 style={{ margin: "0 0 8px" }}>
                  {record.icon} {record.name}
                </h3>
                <p style={{ margin: "4px 0" }}>
                  Type: {record.type}
                </p>
                <p style={{ margin: "4px 0" }}>
                  Status: {record.status}
                </p>
                <small>
                  Added:{" "}
                  {record.created_at
                    ? new Date(record.created_at).toLocaleString()
                    : "Date unavailable"}
                </small>
              </div>

              <div>
                {record.is_active === false ? (
                  <p style={{ color: "#b45309" }}>
                    Inactive record
                  </p>
                ) : (
                  <button
                    className="login-btn"
                    onClick={() => verifyRecord(record)}
                  >
                    Verify Record
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminVerificationPanel;
