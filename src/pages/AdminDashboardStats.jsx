
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

function AdminDashboardStats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function getCount(table, filters = []) {
    let query = supabase
      .from(table)
      .select("id", { count: "exact", head: true });

    filters.forEach(([column, value]) => {
      query = query.eq(column, value);
    });

    const { count, error } = await query;

    if (error) throw error;

    return count ?? 0;
  }

  async function loadStats() {
    setLoading(true);
    setError("");

    try {
      const [
        doctors,
        verifiedDoctors,
        activeDoctors,
        medicines,
        activeMedicines,
        pharmacies,
        verifiedPharmacies,
        activePharmacies,
        workers,
        activeWorkers,
        facilities,
        verifiedFacilities,
        activeFacilities,
        clinics,
        hospitals,
        diagnosticCentres,
      ] = await Promise.all([
        getCount("doctors"),
        getCount("doctors", [["is_verified", true]]),
        getCount("doctors", [["is_active", true]]),

        getCount("medicines"),
        getCount("medicines", [["is_active", true]]),

        getCount("pharmacies"),
        getCount("pharmacies", [["is_verified", true]]),
        getCount("pharmacies", [["is_active", true]]),

        getCount("social_workers"),
        getCount("social_workers", [["is_active", true]]),

        getCount("health_facilities"),
        getCount("health_facilities", [
          ["verification_status", "verified"],
        ]),
        getCount("health_facilities", [["is_active", true]]),

        getCount("health_facilities", [["facility_type", "clinic"]]),
        getCount("health_facilities", [["facility_type", "hospital"]]),
        getCount("health_facilities", [
          ["facility_type", "diagnostic_center"],
        ]),
      ]);

      setStats({
        doctors,
        verifiedDoctors,
        activeDoctors,
        medicines,
        activeMedicines,
        pharmacies,
        verifiedPharmacies,
        activePharmacies,
        workers,
        activeWorkers,
        facilities,
        verifiedFacilities,
        activeFacilities,
        clinics,
        hospitals,
        diagnosticCentres,
      });
    } catch (err) {
      setError(err.message || "Unable to load dashboard statistics.");
    }

    setLoading(false);
  }

  useEffect(() => {
    loadStats();
  }, []);

  const cards = stats
    ? [
        {
          title: "Total Doctors",
          value: stats.doctors,
          detail: `${stats.verifiedDoctors} verified · ${stats.activeDoctors} active`,
          icon: "🩺",
        },
        {
          title: "Total Medicines",
          value: stats.medicines,
          detail: `${stats.activeMedicines} active`,
          icon: "💊",
        },
        {
          title: "Total Pharmacies",
          value: stats.pharmacies,
          detail: `${stats.verifiedPharmacies} verified · ${stats.activePharmacies} active`,
          icon: "🏪",
        },
        {
          title: "Social Workers",
          value: stats.workers,
          detail: `${stats.activeWorkers} active`,
          icon: "🤝",
        },
        {
          title: "Total Facilities",
          value: stats.facilities,
          detail: `${stats.verifiedFacilities} verified · ${stats.activeFacilities} active`,
          icon: "🏥",
        },
        {
          title: "Clinics",
          value: stats.clinics,
          detail: "Clinic records",
          icon: "🏥",
        },
        {
          title: "Hospitals",
          value: stats.hospitals,
          detail: "Hospital records",
          icon: "🏨",
        },
        {
          title: "Diagnostic Centres",
          value: stats.diagnosticCentres,
          detail: "Diagnostic centre records",
          icon: "🔬",
        },
      ]
    : [];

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
          <h2>Dashboard Overview</h2>
          <p>Live statistics from your HealthBridge database.</p>
        </div>

        <button
          className="login-btn"
          onClick={loadStats}
          disabled={loading}
        >
          {loading ? "Loading..." : "↻ Refresh Statistics"}
        </button>
      </div>

      {loading && <p>Loading dashboard statistics...</p>}

      {error && (
        <div
          style={{
            padding: "15px",
            background: "#fff0f0",
            color: "#b00020",
            borderRadius: "8px",
            marginTop: "15px",
          }}
        >
          Statistics error: {error}
          <button onClick={loadStats} style={{ marginLeft: "10px" }}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !error && stats && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "18px",
            marginTop: "20px",
          }}
        >
          {cards.map((card) => (
            <div
              key={card.title}
              style={{
                background: "#fff",
                padding: "22px",
                border: "1px solid #e5e5e5",
                borderRadius: "12px",
                boxShadow: "0 3px 12px rgba(0,0,0,0.04)",
              }}
            >
              <div style={{ fontSize: "28px" }}>{card.icon}</div>
              <p style={{ marginBottom: "5px" }}>{card.title}</p>
              <h2 style={{ fontSize: "30px", margin: "5px 0" }}>
                {card.value}
              </h2>
              <small style={{ color: "#666" }}>{card.detail}</small>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminDashboardStats;
