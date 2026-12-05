
import React, { useState } from "react";
import { discoverDoctors } from "../services/doctorDiscovery";

function hasKnownSpecialty(doctor) {
  const value = String(doctor.specialization || "")
    .trim()
    .toLowerCase();

  return ![
    "",
    "not specified",
    "unknown",
    "n/a",
    "na",
    "none",
  ].includes(value);
}

function DoctorCard({ doctor }) {
  const isVerified = doctor.verification_status === "verified";

  const phone = doctor.phone
    ? String(doctor.phone).trim()
    : "";

  const address = [
    doctor.address,
    doctor.city,
    doctor.district,
    doctor.state,
    doctor.pincode,
  ]
    .filter(Boolean)
    .join(", ");

  const doctorImage =
    doctor.photo_url ||
    doctor.image_url ||
    doctor.avatar_url ||
    "";

  const initials = String(doctor.name || "Doctor")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");

  return (
    <article className="doctor-premium-card">
      <div className="doctor-card-top">
        {doctorImage ? (
          <img
            src={doctorImage}
            alt={`Photo of ${doctor.name || "doctor"}`}
            className="doctor-avatar"
          />
        ) : (
          <div className="doctor-avatar doctor-avatar-placeholder">
            {initials || "DR"}
          </div>
        )}

        <div className="doctor-main-info">
          <h3>{doctor.name || "Unnamed listing"}</h3>

          <p className="doctor-specialty">
            {doctor.specialization || "Specialization not specified"}
          </p>

          {doctor.clinic_name && (
            <p className="doctor-clinic">
              <span>🏥</span> {doctor.clinic_name}
            </p>
          )}
        </div>

        <span
          className={`doctor-verification ${
            isVerified ? "verified" : "unverified"
          }`}
        >
          {isVerified ? "✓ Verified" : "⚠ Unverified"}
        </span>
      </div>

      <div className="doctor-details-grid">
        <div className="doctor-detail">
          <span className="doctor-detail-icon">📍</span>
          <div>
            <small>Location</small>
            <p>{address || "Address not available"}</p>
          </div>
        </div>

        {doctor.distance_km != null && (
          <div className="doctor-detail">
            <span className="doctor-detail-icon">🚗</span>
            <div>
              <small>Distance</small>
              <p>{doctor.distance_km} km away</p>
            </div>
          </div>
        )}

        {doctor.timings && (
          <div className="doctor-detail">
            <span className="doctor-detail-icon">🕒</span>
            <div>
              <small>Timings</small>
              <p>{doctor.timings}</p>
            </div>
          </div>
        )}

        <div className="doctor-detail">
          <span className="doctor-detail-icon">📞</span>
          <div>
            <small>Contact</small>
            <p>{phone || "Phone number not available"}</p>
          </div>
        </div>

        <div className="doctor-detail">
          <span className="doctor-detail-icon">🔎</span>
          <div>
            <small>Information source</small>
            <p>{doctor.source_name || "Source unavailable"}</p>
          </div>
        </div>
      </div>

      <div className="doctor-card-actions">
        {phone && (
          <a href={`tel:${phone}`} className="doctor-call-button">
            ☎ Call Doctor
          </a>
        )}

        {doctor.source_url && (
          <a
            href={doctor.source_url}
            target="_blank"
            rel="noreferrer"
            className="doctor-source-button"
          >
            View Source ↗
          </a>
        )}
      </div>

      <div
        className={`doctor-trust-note ${
          isVerified ? "trust-verified" : "trust-unverified"
        }`}
      >
        {isVerified
          ? "✓ Verified by HealthBridge"
          : "External listing – not verified by HealthBridge"}
      </div>
    </article>
  );
}

function DoctorFinder() {
  const [location, setLocation] = useState("");
  const [specialty, setSpecialty] = useState("");
  const [radius, setRadius] = useState("10");
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasSearched, setHasSearched] = useState(false);
  const [source, setSource] = useState("");
  const [warning, setWarning] = useState("");

  const searchDoctors = async (e) => {
    e.preventDefault();

    if (!location.trim()) {
      setError("Please enter a city, area or PIN code.");
      return;
    }

    setLoading(true);
    setError("");
    setWarning("");
    setDoctors([]);
    setSource("");
    setHasSearched(true);

    try {
      const result = await discoverDoctors(
        location,
        specialty,
        Number(radius)
      );

      if (!result || !result.success) {
        throw new Error(result?.error || "Doctor search failed.");
      }

      setDoctors(result.doctors || []);
      setSource(result.source || "");
      setWarning(result.warning || "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const matchingDoctors = specialty
    ? doctors.filter(
        (doctor) =>
          doctor.verification_status === "verified" ||
          doctor.specialty_match === true
      )
    : doctors;

  const otherNearbyListings = specialty
    ? doctors.filter(
        (doctor) =>
          !hasKnownSpecialty(doctor) &&
          doctor.specialty_match !== true &&
          doctor.verification_status !== "verified"
      )
    : [];

  return (
    <div className="doctor-page">
      <style>{`
        .doctor-page {
          min-height: 100vh;
          padding: 38px 6% 75px;
          background: #f4f8fc;
          color: #263d52;
        }

        .doctor-hero {
          min-height: 270px;
          padding: 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          border-radius: 24px;
          overflow: hidden;
          background:
            linear-gradient(90deg, rgba(13,43,69,.96), rgba(13,70,91,.76)),
            url("https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1400&auto=format&fit=crop&q=85");
          background-position: center;
          background-size: cover;
          box-shadow: 0 18px 40px rgba(21,62,101,.14);
        }

        .doctor-hero-content {
          max-width: 650px;
          color: white;
        }

        .doctor-hero-tag {
          display: inline-block;
          padding: 8px 13px;
          border: 1px solid rgba(255,255,255,.3);
          border-radius: 30px;
          color: #c9fff3;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1.2px;
          margin-bottom: 15px;
        }

        .doctor-hero h1 {
          color: white;
          font-size: clamp(32px, 4vw, 46px);
          margin-bottom: 12px;
        }

        .doctor-hero p {
          color: #e1edf5;
          font-size: 15px;
          max-width: 540px;
        }

        .doctor-hero-icon {
          width: 105px;
          height: 105px;
          min-width: 105px;
          display: grid;
          place-items: center;
          border-radius: 28px;
          background: rgba(255,255,255,.16);
          border: 1px solid rgba(255,255,255,.25);
          font-size: 52px;
          backdrop-filter: blur(8px);
        }

        .doctor-search-panel {
          position: relative;
          margin: -28px auto 35px;
          width: calc(100% - 45px);
          padding: 25px;
          border-radius: 18px;
          background: white;
          box-shadow: 0 12px 35px rgba(21,62,101,.10);
          border: 1px solid #e5edf3;
        }

        .doctor-search-title {
          color: #153e65;
          font-size: 19px;
          margin-bottom: 17px;
        }

        .doctor-search-form {
          display: grid;
          grid-template-columns: 2fr 1.2fr 1fr auto;
          gap: 12px;
        }

        .doctor-search-form input,
        .doctor-search-form select {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #dce5ee;
          border-radius: 10px;
          background: #fff;
          color: #263d52;
          font-size: 14px;
        }

        .doctor-search-form input:focus,
        .doctor-search-form select:focus {
          outline: none;
          border-color: #0e9f91;
          box-shadow: 0 0 0 3px rgba(14,159,145,.10);
        }

        .doctor-search-button {
          padding: 13px 22px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg,#0e9f91,#087f79);
          color: white;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .doctor-search-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .doctor-search-hint {
          margin-top: 13px;
          color: #8292a2;
          font-size: 12px;
        }

        .doctor-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          margin: 25px 0 18px;
        }

        .doctor-results-heading h2 {
          font-size: 23px;
          color: #153e65;
        }

        .doctor-count {
          padding: 8px 13px;
          border-radius: 30px;
          background: #e7f7f4;
          color: #087f79;
          font-size: 13px;
          font-weight: 750;
        }

        .doctor-premium-card {
          padding: 23px;
          border: 1px solid #e4ebf2;
          border-radius: 18px;
          background: white;
          box-shadow: 0 6px 24px rgba(21,62,101,.055);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .doctor-premium-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 15px 32px rgba(21,62,101,.10);
        }

        .doctor-card-top {
          display: flex;
          align-items: center;
          gap: 17px;
          flex-wrap: wrap;
        }

        .doctor-avatar {
          width: 76px;
          height: 76px;
          flex-shrink: 0;
          border-radius: 19px;
          object-fit: cover;
          background: #e8f3f5;
        }

        .doctor-avatar-placeholder {
          display: grid;
          place-items: center;
          color: #087f79;
          font-size: 25px;
          font-weight: 800;
          background: linear-gradient(135deg,#d9f4ee,#e9eaff);
        }

        .doctor-main-info {
          flex: 1;
          min-width: 180px;
        }

        .doctor-main-info h3 {
          color: #153e65;
          font-size: 20px;
          margin-bottom: 5px;
        }

        .doctor-specialty {
          color: #0e9f91;
          font-size: 14px;
          font-weight: 700;
        }

        .doctor-clinic {
          color: #718397;
          font-size: 13px;
          margin-top: 5px;
        }

        .doctor-verification {
          padding: 8px 12px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
        }

        .doctor-verification.verified {
          color: #16834a;
          background: #e8f7ee;
        }

        .doctor-verification.unverified {
          color: #986500;
          background: #fff4df;
        }

        .doctor-details-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
          padding: 20px 0;
          margin-top: 20px;
          border-top: 1px solid #edf1f5;
        }

        .doctor-detail {
          display: flex;
          align-items: flex-start;
          gap: 11px;
          min-width: 0;
        }

        .doctor-detail-icon {
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #edf7f7;
          font-size: 16px;
        }

        .doctor-detail small {
          color: #8494a4;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: .5px;
        }

        .doctor-detail p {
          color: #344b60;
          font-size: 13px;
          font-weight: 600;
          overflow-wrap: anywhere;
          margin-top: 3px;
        }

        .doctor-card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 5px;
        }

        .doctor-call-button,
        .doctor-source-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 11px 17px;
          border-radius: 9px;
          text-decoration: none;
          font-size: 13px;
          font-weight: 750;
        }

        .doctor-call-button {
          color: white;
          background: #0e9f91;
        }

        .doctor-source-button {
          color: #153e65;
          background: #edf3f8;
        }

        .doctor-trust-note {
          margin-top: 18px;
          padding-top: 13px;
          border-top: 1px solid #edf1f5;
          font-size: 12px;
          font-weight: 750;
        }

        .trust-verified {
          color: #16834a;
        }

        .trust-unverified {
          color: #a66b00;
        }

        .doctor-notice {
          margin-bottom: 18px;
          padding: 14px 17px;
          border-radius: 11px;
          font-size: 13px;
          line-height: 1.6;
        }

        .doctor-error {
          background: #fff0f0;
          color: #b42318;
          border: 1px solid #ffd6d6;
        }

        .doctor-warning {
          background: #fff8e8;
          color: #805b13;
          border: 1px solid #f2dfad;
        }

        .doctor-source-info {
          margin-bottom: 15px;
          color: #718397;
          font-size: 13px;
        }

        .doctor-empty-state {
          padding: 35px 20px;
          text-align: center;
          border-radius: 16px;
          background: white;
          border: 1px solid #e4ebf2;
        }

        .doctor-empty-state-icon {
          font-size: 38px;
          margin-bottom: 12px;
        }

        .doctor-empty-state h3 {
          color: #153e65;
          margin-bottom: 8px;
        }

        .doctor-empty-state p {
          color: #718397;
          font-size: 14px;
        }

        .doctor-loading {
          padding: 22px;
          text-align: center;
          color: #0e8f84;
          font-weight: 700;
        }

        @media(max-width: 900px) {
          .doctor-search-form {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .doctor-search-button {
            min-height: 48px;
          }
        }

        @media(max-width: 600px) {
          .doctor-page {
            padding: 20px 15px 50px;
          }

          .doctor-hero {
            min-height: 250px;
            padding: 28px 22px;
          }

          .doctor-hero-icon {
            display: none;
          }

          .doctor-search-panel {
            width: calc(100% - 18px);
            padding: 19px;
            margin-top: -20px;
          }

          .doctor-search-form {
            grid-template-columns: 1fr;
          }

          .doctor-details-grid {
            grid-template-columns: 1fr;
          }

          .doctor-card-top {
            align-items: flex-start;
          }

          .doctor-verification {
            margin-left: 0;
          }

          .doctor-premium-card {
            padding: 17px;
          }

          .doctor-results-heading h2 {
            font-size: 20px;
          }

          .doctor-card-actions a {
            flex: 1;
          }
        }
      `}</style>

      <section className="doctor-hero">
        <div className="doctor-hero-content">
          <span className="doctor-hero-tag">
            HEALTHBRIDGE DOCTOR DIRECTORY
          </span>

          <h1>Find the Right Doctor for Your Health</h1>

          <p>
            Discover nearby doctors, explore specializations and
            find contact information to help plan your healthcare visit.
          </p>
        </div>

        <div className="doctor-hero-icon">🩺</div>
      </section>

      <section className="doctor-search-panel">
        <h2 className="doctor-search-title">
          🔎 Search Doctors Near You
        </h2>

        <form onSubmit={searchDoctors} className="doctor-search-form">
          <input
            type="text"
            placeholder="Enter city, area or PIN code"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          <select
            value={specialty}
            onChange={(e) => setSpecialty(e.target.value)}
          >
            <option value="">All Specializations</option>
            <option value="General Physician">General Physician</option>
            <option value="Cardiologist">Cardiologist</option>
            <option value="Dermatologist">Dermatologist</option>
            <option value="Dentist">Dentist</option>
            <option value="Pediatrician">Pediatrician</option>
            <option value="Neurologist">Neurologist</option>
          </select>

          <select
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
          >
            <option value="5">Within 5 km</option>
            <option value="10">Within 10 km</option>
            <option value="25">Within 25 km</option>
            <option value="50">Within 50 km</option>
          </select>

          <button
            type="submit"
            disabled={loading}
            className="doctor-search-button"
          >
            {loading ? "Searching..." : "Search Doctors →"}
          </button>
        </form>

        <p className="doctor-search-hint">
          📍 Search by city, locality or PIN code. Select a distance
          to explore nearby listings.
        </p>
      </section>

      {error && (
        <div className="doctor-notice doctor-error">
          Error: {error}
        </div>
      )}

      {source && (
        <p className="doctor-source-info">
          <strong>Data sources:</strong> {source}
        </p>
      )}

      {warning && (
        <div className="doctor-notice doctor-warning">
          Live search notice: {warning}
        </div>
      )}

      {loading && (
        <div className="doctor-loading">
          ⏳ Searching for doctors...
        </div>
      )}

      {hasSearched && !loading && !error && (
        <div className="doctor-results-heading">
          <h2>
            {specialty ? `${specialty} Results` : "Doctor Listings"}
          </h2>

          <span className="doctor-count">
            {doctors.length} listings · {radius} km radius
          </span>
        </div>
      )}

      {hasSearched && !loading && !error && (
        <>
          {matchingDoctors.length > 0 && (
            <section style={{ marginBottom: "30px" }}>
              {specialty && (
                <h3 style={{ marginBottom: "15px", color: "#153e65" }}>
                  Matching {specialty} Listings
                </h3>
              )}

              <div style={{ display: "grid", gap: "18px" }}>
                {matchingDoctors.map((doctor, index) => (
                  <DoctorCard
                    key={
                      doctor.id ||
                      doctor.source_url ||
                      `${doctor.name}-${index}`
                    }
                    doctor={doctor}
                  />
                ))}
              </div>
            </section>
          )}

          {specialty && otherNearbyListings.length > 0 && (
            <section style={{ marginBottom: "30px" }}>
              <div className="doctor-notice doctor-warning">
                <h3 style={{ color: "#805b13", marginBottom: "7px" }}>
                  Other Nearby Listings
                </h3>

                These listings do not have a specified specialization.
                They are not confirmed matches for your selected specialty.
              </div>

              <div style={{ display: "grid", gap: "18px" }}>
                {otherNearbyListings.map((doctor, index) => (
                  <DoctorCard
                    key={
                      doctor.id ||
                      doctor.source_url ||
                      `${doctor.name}-${index}`
                    }
                    doctor={doctor}
                  />
                ))}
              </div>
            </section>
          )}

          {doctors.length === 0 && (
            <div className="doctor-empty-state">
              <div className="doctor-empty-state-icon">🩺</div>
              <h3>No doctor listings found</h3>
              <p>Try another location or specialization.</p>
            </div>
          )}

          {doctors.length > 0 &&
            matchingDoctors.length === 0 &&
            otherNearbyListings.length === 0 && (
              <div className="doctor-empty-state">
                <div className="doctor-empty-state-icon">🔍</div>
                <h3>No matching listings found</h3>
                <p>Try another location or specialization.</p>
              </div>
            )}
        </>
      )}
    </div>
  );
}

export default DoctorFinder;
