
import React, { useState } from "react";
import { discoverFacilities } from "../services/facilityDiscovery";
import FacilityMap from "../components/FacilityMap";

function FacilityFinder() {
  const [location, setLocation] = useState("");
  const [facilityType, setFacilityType] = useState("");
  const [radius, setRadius] = useState(10);
  const [facilities, setFacilities] = useState([]);
  const [searchCenter, setSearchCenter] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const searchFacilities = async (e) => {
    e.preventDefault();

    if (!location.trim()) {
      setError("Please enter a city, area or PIN code.");
      return;
    }

    setLoading(true);
    setError("");
    setWarning("");
    setFacilities([]);
    setSearchCenter(null);
    setHasSearched(true);

    try {
      const result = await discoverFacilities(
        location,
        facilityType,
        radius
      );

      if (!result || !result.success) {
        throw new Error(
          result?.error || "Facility search failed."
        );
      }

      setFacilities(result.facilities || []);
      setSearchCenter(result.search_center || null);
      setWarning(result.warning || "");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  const formatType = (type) => {
    const labels = {
      clinic: "Clinic",
      hospital: "Hospital",
      diagnostic_center: "Diagnostic Centre",
    };

    return labels[type] || type;
  };

  const getFacilityIcon = (type) => {
    const icons = {
      clinic: "🩺",
      hospital: "🏥",
      diagnostic_center: "🔬",
    };

    return icons[type] || "⚕️";
  };

  return (
    <div className="facility-page">
      <style>{`
        .facility-page {
          min-height: 100vh;
          padding: 35px 6% 70px;
          background: #f4f8fc;
          color: #263d52;
        }

        .facility-hero {
          min-height: 270px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding: 42px;
          border-radius: 23px;
          overflow: hidden;
          background:
            linear-gradient(90deg,rgba(12,43,68,.96),rgba(12,77,84,.75)),
            url("https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1400&auto=format&fit=crop&q=85");
          background-size: cover;
          background-position: center;
          box-shadow: 0 18px 40px rgba(21,62,101,.13);
        }

        .facility-hero-content {
          max-width: 650px;
        }

        .facility-hero-tag {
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

        .facility-hero h1 {
          color: white;
          font-size: clamp(30px,4vw,44px);
          margin-bottom: 12px;
        }

        .facility-hero p {
          color: #e1edf5;
          max-width: 530px;
          font-size: 15px;
        }

        .facility-hero-icon {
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

        .facility-search-panel {
          margin-top: 32px;
          padding: 28px;
          background: white;
          border: 1px solid #e5edf3;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(21,62,101,.055);
        }

        .facility-heading {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 23px;
        }

        .facility-heading-icon {
          width: 53px;
          height: 53px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #e8f8f5;
          font-size: 27px;
        }

        .facility-heading h2 {
          color: #153e65;
          font-size: 23px;
          margin-bottom: 4px;
        }

        .facility-heading p {
          color: #8494a4;
          font-size: 13px;
        }

        .facility-search-form {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr auto;
          align-items: end;
          gap: 12px;
        }

        .facility-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .facility-field label {
          color: #153e65;
          font-size: 13px;
          font-weight: 750;
        }

        .facility-field input,
        .facility-field select {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #dce5ee;
          border-radius: 10px;
          background: white;
          color: #263d52;
          font-size: 13px;
        }

        .facility-field input:focus,
        .facility-field select:focus {
          outline: none;
          border-color: #0e9f91;
          box-shadow: 0 0 0 3px rgba(14,159,145,.10);
        }

        .facility-search-button {
          min-height: 46px;
          padding: 13px 19px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg,#0e9f91,#087f79);
          color: white;
          font-weight: 750;
          white-space: nowrap;
          cursor: pointer;
        }

        .facility-search-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .facility-notice {
          margin-top: 17px;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.6;
        }

        .facility-error {
          color: #b42318;
          background: #fff0f0;
          border: 1px solid #ffd6d6;
        }

        .facility-warning {
          color: #805b13;
          background: #fff8e8;
          border: 1px solid #f2dfad;
        }

        .facility-loading {
          padding: 25px;
          text-align: center;
          color: #0e8f84;
          font-weight: 750;
        }

        .facility-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 30px 0 18px;
        }

        .facility-results-heading h2 {
          color: #153e65;
          font-size: 23px;
        }

        .facility-result-count {
          color: #087f79;
          background: #e8f8f5;
          padding: 8px 13px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
        }

        .facility-map-panel {
          margin-bottom: 25px;
          padding: 15px;
          border: 1px solid #e3ebf2;
          border-radius: 17px;
          background: white;
          box-shadow: 0 8px 24px rgba(21,62,101,.05);
          overflow: hidden;
        }

        .facility-map-title {
          padding: 5px 5px 15px;
          color: #153e65;
          font-size: 17px;
          font-weight: 800;
        }

        .facility-cards-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 18px;
        }

        .facility-card {
          overflow: hidden;
          background: white;
          border: 1px solid #e3ebf2;
          border-radius: 17px;
          box-shadow: 0 7px 22px rgba(21,62,101,.04);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .facility-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 13px 30px rgba(21,62,101,.09);
        }

        .facility-card-image {
          height: 145px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(135deg,#e4f5f2,#e9edfa);
          font-size: 55px;
          overflow: hidden;
        }

        .facility-card-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .facility-card-content {
          padding: 21px;
        }

        .facility-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 14px;
        }

        .facility-card-top h3 {
          color: #153e65;
          font-size: 18px;
          overflow-wrap: anywhere;
        }

        .facility-type-tag {
          display: inline-block;
          margin-top: 7px;
          padding: 5px 9px;
          border-radius: 30px;
          background: #edf3fa;
          color: #476681;
          font-size: 10px;
          font-weight: 800;
        }

        .facility-verified {
          display: inline-block;
          flex-shrink: 0;
          padding: 6px 9px;
          border-radius: 30px;
          background: #e8f7ee;
          color: #16834a;
          font-size: 10px;
          font-weight: 800;
        }

        .facility-unverified {
          display: inline-block;
          flex-shrink: 0;
          padding: 6px 9px;
          border-radius: 30px;
          background: #fff4df;
          color: #986500;
          font-size: 10px;
          font-weight: 800;
        }

        .facility-card-info {
          display: grid;
          gap: 11px;
          padding-top: 15px;
          border-top: 1px solid #edf1f5;
        }

        .facility-card-info p {
          color: #526579;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .facility-card-info strong {
          color: #153e65;
        }

        .facility-distance {
          color: #087f79 !important;
          font-weight: 800;
        }

        .facility-card-info a {
          color: #0e9f91;
          text-decoration: none;
          font-weight: 750;
        }

        .facility-source-link {
          display: inline-block;
          margin-top: 16px;
          color: #153e65;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
        }

        .facility-empty {
          padding: 35px 20px;
          text-align: center;
          border-radius: 14px;
          background: #f6f9fc;
          border: 1px dashed #d5e1eb;
        }

        .facility-empty span {
          display: block;
          font-size: 38px;
          margin-bottom: 10px;
        }

        .facility-empty h3 {
          color: #153e65;
          margin-bottom: 7px;
        }

        .facility-empty p {
          color: #718397;
          font-size: 13px;
        }

        .facility-map-credit {
          margin-top: 22px;
          color: #718397;
          font-size: 12px;
        }

        @media(max-width: 1050px) {
          .facility-search-form {
            grid-template-columns: 1fr 1fr;
          }

          .facility-search-button {
            grid-column: 1 / -1;
          }
        }

        @media(max-width: 750px) {
          .facility-cards-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 600px) {
          .facility-page {
            padding: 20px 15px 50px;
          }

          .facility-hero {
            min-height: 240px;
            padding: 28px 22px;
          }

          .facility-hero-icon {
            display: none;
          }

          .facility-search-panel {
            padding: 19px;
            margin-top: 22px;
          }

          .facility-heading h2 {
            font-size: 20px;
          }

          .facility-search-form {
            grid-template-columns: 1fr;
          }

          .facility-search-button {
            grid-column: auto;
          }

          .facility-map-panel {
            padding: 10px;
          }

          .facility-card-content {
            padding: 17px;
          }

          .facility-card-top {
            flex-direction: column;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="facility-hero">
        <div className="facility-hero-content">
          <span className="facility-hero-tag">
            HEALTHBRIDGE FACILITY DIRECTORY
          </span>

          <h1>Find Trusted Healthcare Facilities</h1>

          <p>
            Discover nearby hospitals, clinics and diagnostic
            centres with HealthBridge.
          </p>
        </div>

        <div className="facility-hero-icon">🏥</div>
      </section>

      {/* SEARCH */}
      <section className="facility-search-panel">
        <div className="facility-heading">
          <div className="facility-heading-icon">📍</div>

          <div>
            <h2>Search Healthcare Facilities</h2>
            <p>Choose your location, facility type and search radius.</p>
          </div>
        </div>

        <form
          onSubmit={searchFacilities}
          className="facility-search-form"
        >
          <div className="facility-field">
            <label htmlFor="facility-location">
              Location
            </label>

            <input
              id="facility-location"
              type="text"
              placeholder="City, area or PIN code"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="facility-field">
            <label htmlFor="facility-type">
              Facility Type
            </label>

            <select
              id="facility-type"
              value={facilityType}
              onChange={(e) => setFacilityType(e.target.value)}
            >
              <option value="">All Facilities</option>
              <option value="clinic">Clinics</option>
              <option value="hospital">Hospitals</option>
              <option value="diagnostic_center">
                Diagnostic Centres
              </option>
            </select>
          </div>

          <div className="facility-field">
            <label htmlFor="facility-radius">
              Search Radius
            </label>

            <select
              id="facility-radius"
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
            >
              <option value={5}>Within 5 km</option>
              <option value={10}>Within 10 km</option>
              <option value={25}>Within 25 km</option>
              <option value={50}>Within 50 km</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="facility-search-button"
          >
            {loading ? "Searching..." : "Search Facilities →"}
          </button>
        </form>

        {error && (
          <div className="facility-notice facility-error">
            Error: {error}
          </div>
        )}

        {warning && (
          <div className="facility-notice facility-warning">
            {warning}
          </div>
        )}
      </section>

      {/* LOADING */}
      {loading && (
        <div className="facility-loading">
          ⏳ Discovering nearby healthcare facilities...
        </div>
      )}

      {/* RESULTS */}
      {hasSearched && !loading && !error && (
        <>
          <div className="facility-results-heading">
            <h2>Healthcare Facilities</h2>

            <span className="facility-result-count">
              {facilities.length} found · Within {radius} km
            </span>
          </div>

          {/* EXISTING INTERACTIVE MAP */}
          {facilities.length > 0 && (
            <div className="facility-map-panel">
              <div className="facility-map-title">
                📍 Facilities on Map
              </div>

              <FacilityMap
                facilities={facilities}
                center={searchCenter}
              />
            </div>
          )}

          {facilities.length > 0 ? (
            <div className="facility-cards-grid">
              {facilities.map((facility) => {
                const isVerified =
                  facility.verification_status === "verified";

                const addressParts = [
                  facility.address,
                  facility.city,
                  facility.district,
                  facility.state,
                  facility.pincode,
                ].filter(Boolean);

                const address = [...new Set(addressParts)].join(", ");

                const photo =
                  facility.photo_url ||
                  facility.image_url ||
                  facility.image;

                return (
                  <article
                    key={facility.id}
                    className="facility-card"
                  >
                    <div className="facility-card-image">
                      {photo ? (
                        <img
                          src={photo}
                          alt={facility.name || "Healthcare facility"}
                          loading="lazy"
                        />
                      ) : (
                        getFacilityIcon(facility.facility_type)
                      )}
                    </div>

                    <div className="facility-card-content">
                      <div className="facility-card-top">
                        <div>
                          <h3>
                            {facility.name || "Healthcare Facility"}
                          </h3>

                          <span className="facility-type-tag">
                            {formatType(facility.facility_type)}
                          </span>
                        </div>

                        <span
                          className={
                            isVerified
                              ? "facility-verified"
                              : "facility-unverified"
                          }
                        >
                          {isVerified
                            ? "✓ Verified"
                            : "⚠ Unverified"}
                        </span>
                      </div>

                      <div className="facility-card-info">
                        {facility.distance_km != null && (
                          <p className="facility-distance">
                            📍 {facility.distance_km} km away
                          </p>
                        )}

                        {address && (
                          <p>
                            <strong>Address:</strong> {address}
                          </p>
                        )}

                        {facility.phone && (
                          <p>
                            <strong>Contact:</strong>{" "}
                            <a href={`tel:${facility.phone}`}>
                              {facility.phone}
                            </a>
                          </p>
                        )}

                        {facility.source_name && (
                          <p>
                            <strong>Source:</strong>{" "}
                            {facility.source_name}
                          </p>
                        )}
                      </div>

                      {facility.source_url && (
                        <a
                          href={facility.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="facility-source-link"
                        >
                          View Source Record ↗
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="facility-empty">
              <span>🏥</span>
              <h3>No Facilities Found</h3>
              <p>
                Try another location or a larger search radius.
              </p>
            </div>
          )}

          {facilities.some(
            (facility) => facility.source_name === "OpenStreetMap"
          ) && (
            <p className="facility-map-credit">
              Map data © OpenStreetMap contributors.
            </p>
          )}
        </>
      )}
    </div>
  );
}

export default FacilityFinder;
