
import { useState } from "react";
import { discoverPharmacies } from "../services/pharmacyDiscovery";

function parseMedicineDetails(details) {
  function getField(label) {
    const line = String(details || "")
      .split("\n")
      .find((item) => item.trim().startsWith(label + ":"));

    return line ? line.substring(line.indexOf(":") + 1).trim() : "";
  }

  return {
    name: getField("Medicine"),
    brand: getField("Brand"),
    manufacturer: getField("Manufacturer"),
    medicineSctid: getField("Medicine SCTID"),
    genericSctid: getField("Generic SCTID"),
    dosageForm: getField("Dosage Form"),
    route: getField("Route"),
    composition: getField("Composition"),
    source: getField("Source"),
    lastUpdated: getField("Last Updated"),
    active: getField("Active in Source")
  };
}

function MedicineFinder() {
  const [medicine, setMedicine] = useState("");
  const [location, setLocation] = useState("");
  const [radius, setRadius] = useState("10");

  const [medicines, setMedicines] = useState([]);
  const [pharmacies, setPharmacies] = useState([]);

  const [medicineLoading, setMedicineLoading] = useState(false);
  const [pharmacyLoading, setPharmacyLoading] = useState(false);

  const [medicineError, setMedicineError] = useState("");
  const [pharmacyError, setPharmacyError] = useState("");
  const [medicineSearched, setMedicineSearched] = useState(false);
  const [pharmacySearched, setPharmacySearched] = useState(false);
  const [pharmacyWarning, setPharmacyWarning] = useState("");

  async function handleMedicineSearch(e) {
    e.preventDefault();

    if (!medicine.trim()) {
      alert("Please enter a medicine name.");
      return;
    }

    setMedicineLoading(true);
    setMedicineError("");
    setMedicines([]);
    setMedicineSearched(true);

    try {
      const apiBaseUrl = (
        import.meta.env.VITE_MEDICINE_API_URL ||
        "https://healthbridge-medicine-api.onrender.com"
      ).replace(/\/+$/, "");

      const response = await fetch(
        `${apiBaseUrl}/api/medicines?query=${encodeURIComponent(
          medicine.trim()
        )}`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Medicine search failed.");
      }

      const formattedResults = (data.results || []).map((item, index) => ({
        id: index,
        ...parseMedicineDetails(item.details)
      }));

      setMedicines(formattedResults);
    } catch (error) {
      setMedicineError(
        error.message || "Unable to connect to Medicine Search API."
      );
    } finally {
      setMedicineLoading(false);
    }
  }

  async function handlePharmacySearch(e) {
    e.preventDefault();

    if (!location.trim()) {
      alert("Please enter a city, area or PIN code.");
      return;
    }

    setPharmacyLoading(true);
    setPharmacyError("");
    setPharmacyWarning("");
    setPharmacies([]);
    setPharmacySearched(true);

    try {
      const data = await discoverPharmacies(location, Number(radius));

      if (!data || !data.success) {
        throw new Error(data?.error || "Pharmacy search failed.");
      }

      setPharmacies(data.pharmacies || []);
      setPharmacyWarning(data.warning || "");
    } catch (error) {
      setPharmacyError(error.message || "Pharmacy search failed.");
    } finally {
      setPharmacyLoading(false);
    }
  }

  return (
    <div className="medicine-page">
      <style>{`
        .medicine-page {
          min-height: 100vh;
          padding: 35px 6% 70px;
          background: #f4f8fc;
          color: #263d52;
        }

        .medicine-hero {
          min-height: 260px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          padding: 42px;
          border-radius: 23px;
          overflow: hidden;
          background:
            linear-gradient(90deg, rgba(12,43,68,.96), rgba(12,77,84,.76)),
            url("https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1400&auto=format&fit=crop&q=85");
          background-size: cover;
          background-position: center;
          box-shadow: 0 18px 40px rgba(21,62,101,.13);
        }

        .medicine-hero-content {
          max-width: 650px;
        }

        .medicine-hero-tag {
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

        .medicine-hero h1 {
          color: white;
          font-size: clamp(30px, 4vw, 44px);
          margin-bottom: 12px;
        }

        .medicine-hero p {
          color: #e1edf5;
          max-width: 530px;
          font-size: 15px;
        }

        .medicine-hero-icon {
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

        .medicine-section {
          margin-top: 35px;
          padding: 28px;
          background: white;
          border: 1px solid #e5edf3;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(21,62,101,.055);
        }

        .medicine-section-heading {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 22px;
        }

        .medicine-section-icon {
          width: 53px;
          height: 53px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #e8f8f5;
          font-size: 27px;
        }

        .medicine-section-heading h2 {
          color: #153e65;
          font-size: 23px;
          margin-bottom: 4px;
        }

        .medicine-section-heading p {
          color: #8494a4;
          font-size: 13px;
        }

        .medicine-search-form {
          display: flex;
          gap: 12px;
        }

        .medicine-search-form input {
          flex: 1;
          min-width: 0;
          padding: 14px 16px;
          border: 1px solid #dce5ee;
          border-radius: 10px;
          font-size: 14px;
        }

        .medicine-search-form button,
        .pharmacy-search-button {
          padding: 13px 22px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg,#0e9f91,#087f79);
          color: white;
          font-weight: 750;
          cursor: pointer;
          white-space: nowrap;
        }

        .medicine-search-form button:disabled,
        .pharmacy-search-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .medicine-search-form input:focus,
        .pharmacy-search-form input:focus,
        .pharmacy-search-form select:focus {
          outline: none;
          border-color: #0e9f91;
          box-shadow: 0 0 0 3px rgba(14,159,145,.10);
        }

        .medicine-hint {
          margin-top: 12px;
          font-size: 12px;
          color: #8494a4;
        }

        .medicine-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 25px 0 16px;
        }

        .medicine-results-heading h3 {
          color: #153e65;
          font-size: 20px;
        }

        .medicine-result-count {
          color: #087f79;
          background: #e8f8f5;
          padding: 7px 12px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
        }

        .medicine-results-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
        }

        .medicine-result-card {
          padding: 21px;
          border: 1px solid #e3ebf2;
          border-radius: 16px;
          background: #fff;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .medicine-result-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(21,62,101,.09);
        }

        .medicine-card-top {
          display: flex;
          align-items: flex-start;
          gap: 13px;
          margin-bottom: 17px;
        }

        .medicine-card-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          background: #f0ebff;
          border-radius: 13px;
          font-size: 25px;
        }

        .medicine-card-top h4 {
          color: #153e65;
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .medicine-brand {
          margin-top: 4px;
          color: #0e9f91;
          font-size: 12px;
          font-weight: 750;
        }

        .medicine-info-list {
          display: grid;
          gap: 11px;
          border-top: 1px solid #edf1f5;
          padding-top: 15px;
        }

        .medicine-info-item {
          display: flex;
          flex-direction: column;
          gap: 3px;
        }

        .medicine-info-item small {
          color: #8796a5;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: .6px;
        }

        .medicine-info-item p {
          color: #344b60;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .medicine-status {
          display: inline-block;
          margin-top: 15px;
          padding: 7px 10px;
          border-radius: 7px;
          background: #edf7f2;
          color: #16834a;
          font-size: 11px;
          font-weight: 750;
        }

        .medicine-status.unknown {
          background: #f2f4f7;
          color: #718397;
        }

        .pharmacy-search-form {
          display: grid;
          grid-template-columns: 2fr 1fr auto;
          align-items: end;
          gap: 13px;
        }

        .pharmacy-form-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pharmacy-form-field label {
          color: #153e65;
          font-size: 13px;
          font-weight: 750;
        }

        .pharmacy-search-form input,
        .pharmacy-search-form select {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #dce5ee;
          border-radius: 10px;
          background: white;
          color: #263d52;
          font-size: 14px;
        }

        .pharmacy-search-button {
          min-height: 47px;
        }

        .pharmacy-results-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 17px;
          margin-top: 18px;
        }

        .pharmacy-card {
          padding: 21px;
          border: 1px solid #e3ebf2;
          border-radius: 16px;
          background: white;
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .pharmacy-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 28px rgba(21,62,101,.09);
        }

        .pharmacy-card-heading {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 17px;
        }

        .pharmacy-icon {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #e8f8f5;
          font-size: 25px;
        }

        .pharmacy-card-heading h3 {
          color: #153e65;
          font-size: 17px;
          margin-bottom: 7px;
          overflow-wrap: anywhere;
        }

        .pharmacy-badge {
          display: inline-block;
          padding: 5px 9px;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
        }

        .pharmacy-badge.verified {
          color: #16834a;
          background: #e8f7ee;
        }

        .pharmacy-badge.unverified {
          color: #986500;
          background: #fff4df;
        }

        .pharmacy-info {
          display: grid;
          gap: 11px;
          border-top: 1px solid #edf1f5;
          padding-top: 15px;
        }

        .pharmacy-info p {
          color: #526579;
          font-size: 13px;
          overflow-wrap: anywhere;
        }

        .pharmacy-info strong {
          color: #153e65;
        }

        .pharmacy-info a {
          color: #0e9f91;
          font-weight: 700;
          text-decoration: none;
        }

        .pharmacy-source-link {
          display: inline-block;
          margin-top: 15px;
          color: #153e65;
          font-size: 13px;
          font-weight: 750;
          text-decoration: none;
        }

        .medicine-notice {
          margin-top: 17px;
          padding: 14px 16px;
          border-radius: 10px;
          font-size: 13px;
          line-height: 1.6;
        }

        .medicine-error {
          color: #b42318;
          background: #fff0f0;
          border: 1px solid #ffd6d6;
        }

        .pharmacy-warning {
          color: #805b13;
          background: #fff8e8;
          border: 1px solid #f2dfad;
        }

        .medicine-loading {
          padding: 22px;
          text-align: center;
          color: #0e8f84;
          font-weight: 750;
        }

        .medicine-empty-state {
          padding: 30px 20px;
          text-align: center;
          border-radius: 14px;
          background: #f6f9fc;
          border: 1px dashed #d5e1eb;
          margin-top: 17px;
        }

        .medicine-empty-state span {
          display: block;
          font-size: 35px;
          margin-bottom: 10px;
        }

        .medicine-empty-state h3 {
          color: #153e65;
          margin-bottom: 7px;
        }

        .medicine-empty-state p {
          color: #718397;
          font-size: 13px;
        }

        .medicine-disclaimer {
          margin-top: 30px;
          padding: 19px;
          border-radius: 13px;
          background: #edf3f8;
          border: 1px solid #e0e9f0;
          color: #62788b;
          font-size: 12px;
          line-height: 1.8;
        }

        @media(max-width: 850px) {
          .medicine-results-grid,
          .pharmacy-results-grid {
            grid-template-columns: 1fr;
          }

          .pharmacy-search-form {
            grid-template-columns: 1fr 1fr;
          }

          .pharmacy-search-button {
            grid-column: 1 / -1;
          }
        }

        @media(max-width: 600px) {
          .medicine-page {
            padding: 20px 15px 50px;
          }

          .medicine-hero {
            min-height: 240px;
            padding: 28px 22px;
          }

          .medicine-hero-icon {
            display: none;
          }

          .medicine-section {
            padding: 19px;
            margin-top: 22px;
          }

          .medicine-section-heading h2 {
            font-size: 20px;
          }

          .medicine-search-form {
            flex-direction: column;
          }

          .medicine-search-form input,
          .medicine-search-form button {
            width: 100%;
            min-height: 47px;
          }

          .pharmacy-search-form {
            grid-template-columns: 1fr;
          }

          .pharmacy-search-button {
            grid-column: auto;
          }

          .medicine-result-card,
          .pharmacy-card {
            padding: 17px;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="medicine-hero">
        <div className="medicine-hero-content">
          <span className="medicine-hero-tag">
            HEALTHBRIDGE MEDICINE DIRECTORY
          </span>

          <h1>Medicine Information & Nearby Pharmacies</h1>

          <p>
            Explore medicine information and discover pharmacies
            around your location with HealthBridge.
          </p>
        </div>

        <div className="medicine-hero-icon">💊</div>
      </section>

      {/* MEDICINE SEARCH */}
      <section className="medicine-section">
        <div className="medicine-section-heading">
          <div className="medicine-section-icon">💊</div>

          <div>
            <h2>Medicine Information</h2>
            <p>Search medicine names and explore available records.</p>
          </div>
        </div>

        <form
          onSubmit={handleMedicineSearch}
          className="medicine-search-form"
        >
          <input
            type="text"
            placeholder="Enter medicine name (e.g. Paracetamol)"
            value={medicine}
            onChange={(e) => setMedicine(e.target.value)}
          />

          <button type="submit" disabled={medicineLoading}>
            {medicineLoading ? "Searching..." : "Search Medicine →"}
          </button>
        </form>

        <p className="medicine-hint">
          🔎 Search using a medicine name to view available information.
        </p>

        {medicineError && (
          <div className="medicine-notice medicine-error">
            Error: {medicineError}
          </div>
        )}

        {medicineLoading && (
          <div className="medicine-loading">
            ⏳ Searching medicine records...
          </div>
        )}

        {medicineSearched && !medicineLoading && !medicineError && (
          <>
            {medicines.length > 0 ? (
              <>
                <div className="medicine-results-heading">
                  <h3>Medicine Results</h3>
                  <span className="medicine-result-count">
                    {medicines.length} records found
                  </span>
                </div>

                <div className="medicine-results-grid">
                  {medicines.map((item) => (
                    <article
                      key={item.id}
                      className="medicine-result-card"
                    >
                      <div className="medicine-card-top">
                        <div className="medicine-card-icon">💊</div>

                        <div>
                          <h4>
                            {item.name || "Medicine name unavailable"}
                          </h4>

                          {item.brand && (
                            <p className="medicine-brand">
                              Brand: {item.brand}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="medicine-info-list">
                        {item.manufacturer && (
                          <div className="medicine-info-item">
                            <small>Manufacturer</small>
                            <p>{item.manufacturer}</p>
                          </div>
                        )}

                        {item.dosageForm && (
                          <div className="medicine-info-item">
                            <small>Dosage Form</small>
                            <p>{item.dosageForm}</p>
                          </div>
                        )}

                        {item.route && (
                          <div className="medicine-info-item">
                            <small>Route</small>
                            <p>{item.route}</p>
                          </div>
                        )}

                        {item.composition && (
                          <div className="medicine-info-item">
                            <small>Composition</small>
                            <p>{item.composition}</p>
                          </div>
                        )}

                        {item.medicineSctid && (
                          <div className="medicine-info-item">
                            <small>Medicine SCTID</small>
                            <p>{item.medicineSctid}</p>
                          </div>
                        )}

                        {item.genericSctid && (
                          <div className="medicine-info-item">
                            <small>Generic SCTID</small>
                            <p>{item.genericSctid}</p>
                          </div>
                        )}

                        <div className="medicine-info-item">
                          <small>Source</small>
                          <p>{item.source || "Not provided in this record"}</p>
                        </div>

                        {item.lastUpdated && (
                          <div className="medicine-info-item">
                            <small>Last Updated</small>
                            <p>{item.lastUpdated}</p>
                          </div>
                        )}
                      </div>

                      <span
                        className={`medicine-status ${
                          !item.active ? "unknown" : ""
                        }`}
                      >
                        Active in source: {item.active || "Not specified"}
                      </span>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="medicine-empty-state">
                <span>🔍</span>
                <h3>No medicine records found</h3>
                <p>Try another medicine name.</p>
              </div>
            )}
          </>
        )}
      </section>

      {/* PHARMACY SEARCH */}
      <section className="medicine-section">
        <div className="medicine-section-heading">
          <div className="medicine-section-icon">🏥</div>

          <div>
            <h2>Find a Medical Store</h2>
            <p>Discover nearby pharmacies using your location.</p>
          </div>
        </div>

        <form
          onSubmit={handlePharmacySearch}
          className="pharmacy-search-form"
        >
          <div className="pharmacy-form-field">
            <label htmlFor="pharmacy-location">
              City, Area or PIN Code
            </label>

            <input
              id="pharmacy-location"
              type="text"
              placeholder="Enter city, area or PIN code"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </div>

          <div className="pharmacy-form-field">
            <label htmlFor="pharmacy-radius">
              Search Radius
            </label>

            <select
              id="pharmacy-radius"
              value={radius}
              onChange={(e) => setRadius(e.target.value)}
            >
              <option value="5">5 km</option>
              <option value="10">10 km</option>
              <option value="25">25 km</option>
              <option value="50">50 km</option>
            </select>
          </div>

          <button
            type="submit"
            disabled={pharmacyLoading}
            className="pharmacy-search-button"
          >
            {pharmacyLoading ? "Searching..." : "Find Pharmacy →"}
          </button>
        </form>

        {pharmacyError && (
          <div className="medicine-notice medicine-error">
            Error: {pharmacyError}
          </div>
        )}

        {pharmacyWarning && (
          <div className="medicine-notice pharmacy-warning">
            {pharmacyWarning}
          </div>
        )}

        {pharmacyLoading && (
          <div className="medicine-loading">
            ⏳ Discovering nearby pharmacies...
          </div>
        )}

        {pharmacySearched && !pharmacyLoading && !pharmacyError && (
          <>
            {pharmacies.length > 0 ? (
              <>
                <div className="medicine-results-heading">
                  <h3>Nearby Pharmacy Results</h3>

                  <span className="medicine-result-count">
                    {pharmacies.length} listings · {radius} km
                  </span>
                </div>

                <div className="pharmacy-results-grid">
                  {pharmacies.map((pharmacy, index) => {
                    const verified =
                      pharmacy.verification_status === "verified";

                    const address = [
                      pharmacy.address,
                      pharmacy.city,
                      pharmacy.district,
                      pharmacy.state,
                      pharmacy.pincode
                    ]
                      .filter(Boolean)
                      .join(", ");

                    return (
                      <article
                        key={
                          pharmacy.id ||
                          pharmacy.source_id ||
                          index
                        }
                        className="pharmacy-card"
                      >
                        <div className="pharmacy-card-heading">
                          <div className="pharmacy-icon">🏪</div>

                          <div>
                            <h3>
                              {pharmacy.name ||
                                "Pharmacy name unavailable"}
                            </h3>

                            <span
                              className={`pharmacy-badge ${
                                verified ? "verified" : "unverified"
                              }`}
                            >
                              {verified
                                ? "✓ Verified Pharmacy"
                                : "⚠ Unverified Listing"}
                            </span>
                          </div>
                        </div>

                        <div className="pharmacy-info">
                          {address && (
                            <p>
                              <strong>📍 Address:</strong> {address}
                            </p>
                          )}

                          {pharmacy.distance_km != null && (
                            <p>
                              <strong>🚗 Distance:</strong>{" "}
                              {Number(pharmacy.distance_km).toFixed(2)} km
                            </p>
                          )}

                          {pharmacy.phone && (
                            <p>
                              <strong>📞 Phone:</strong>{" "}
                              <a href={`tel:${pharmacy.phone}`}>
                                {pharmacy.phone}
                              </a>
                            </p>
                          )}

                          <p>
                            <strong>Source:</strong>{" "}
                            {pharmacy.source_name || "Source not specified"}
                          </p>
                        </div>

                        {pharmacy.source_url && (
                          <a
                            href={pharmacy.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="pharmacy-source-link"
                          >
                            View Source ↗
                          </a>
                        )}
                      </article>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="medicine-empty-state">
                <span>🏪</span>
                <h3>No pharmacies found</h3>
                <p>
                  Try another area or increase your search radius.
                </p>
              </div>
            )}
          </>
        )}
      </section>

      {/* DISCLAIMER */}
      <div className="medicine-disclaimer">
        <strong>Important Healthcare Notice</strong>
        <br />
        Medicine information is educational only. It does not provide
        diagnosis, prescriptions or treatment recommendations. Always
        consult a qualified healthcare professional. Pharmacy stock
        and prices must be confirmed directly with the pharmacy.
        External pharmacy listings are not verified by HealthBridge.
      </div>
    </div>
  );
}

export default MedicineFinder;
