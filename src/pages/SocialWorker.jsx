
import { useState } from "react";
import { discoverSocialWorkers } from "../services/socialWorkerDiscovery";

function SocialWorker() {
  const [language, setLanguage] = useState("");
  const [gender, setGender] = useState("");
  const [availability, setAvailability] = useState("");

  const [workers, setWorkers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();

    setLoading(true);
    setError("");
    setWorkers([]);
    setSearched(true);

    try {
      const results = await discoverSocialWorkers({
        language,
        gender,
        availability,
      });

      setWorkers(results);
    } catch (err) {
      setError(err.message || "Unable to find social workers.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="social-page">
      <style>{`
        .social-page {
          min-height: 100vh;
          padding: 35px 6% 70px;
          background: #f4f8fc;
          color: #263d52;
        }

        .social-hero {
          min-height: 260px;
          padding: 42px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 25px;
          border-radius: 23px;
          overflow: hidden;
          background:
            linear-gradient(90deg,rgba(12,43,68,.96),rgba(12,77,84,.76)),
            url("https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=1400&auto=format&fit=crop&q=85");
          background-size: cover;
          background-position: center;
          box-shadow: 0 18px 40px rgba(21,62,101,.13);
        }

        .social-hero-content {
          max-width: 650px;
        }

        .social-hero-tag {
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

        .social-hero h1 {
          color: white;
          font-size: clamp(30px,4vw,44px);
          margin-bottom: 12px;
        }

        .social-hero p {
          color: #e1edf5;
          max-width: 530px;
          font-size: 15px;
        }

        .social-hero-icon {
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

        .social-panel {
          margin-top: 32px;
          padding: 28px;
          background: white;
          border: 1px solid #e5edf3;
          border-radius: 20px;
          box-shadow: 0 10px 30px rgba(21,62,101,.055);
        }

        .social-panel-heading {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 23px;
        }

        .social-panel-icon {
          width: 53px;
          height: 53px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 15px;
          background: #e8f8f5;
          font-size: 27px;
        }

        .social-panel-heading h2 {
          color: #153e65;
          font-size: 23px;
          margin-bottom: 4px;
        }

        .social-panel-heading p {
          color: #8494a4;
          font-size: 13px;
        }

        .social-filter-grid {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 15px;
        }

        .social-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .social-field label {
          color: #153e65;
          font-size: 13px;
          font-weight: 750;
        }

        .social-field input,
        .social-field select {
          width: 100%;
          min-width: 0;
          padding: 14px;
          border: 1px solid #dce5ee;
          border-radius: 10px;
          background: white;
          color: #263d52;
          font-size: 14px;
        }

        .social-field input:focus,
        .social-field select:focus {
          outline: none;
          border-color: #0e9f91;
          box-shadow: 0 0 0 3px rgba(14,159,145,.10);
        }

        .social-submit {
          margin-top: 21px;
          padding: 14px 23px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(135deg,#0e9f91,#087f79);
          color: white;
          font-weight: 750;
          cursor: pointer;
          transition: transform .2s ease;
        }

        .social-submit:hover {
          transform: translateY(-2px);
        }

        .social-submit:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .social-results-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 30px 0 17px;
        }

        .social-results-heading h2 {
          color: #153e65;
          font-size: 22px;
        }

        .social-result-count {
          color: #087f79;
          background: #e8f8f5;
          padding: 7px 12px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
        }

        .social-workers-grid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 18px;
        }

        .social-worker-card {
          padding: 23px;
          border: 1px solid #e3ebf2;
          border-radius: 17px;
          background: white;
          box-shadow: 0 7px 22px rgba(21,62,101,.04);
          transition: transform .2s ease, box-shadow .2s ease;
        }

        .social-worker-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 13px 30px rgba(21,62,101,.09);
        }

        .social-worker-header {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 18px;
        }

        .social-worker-avatar {
          width: 60px;
          height: 60px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 18px;
          background: linear-gradient(135deg,#e3f5f2,#eee8ff);
          color: #153e65;
          font-size: 25px;
          font-weight: 800;
        }

        .social-worker-header h3 {
          color: #153e65;
          font-size: 18px;
          margin-bottom: 6px;
          overflow-wrap: anywhere;
        }

        .social-gender {
          color: #8293a3;
          font-size: 12px;
        }

        .social-worker-info {
          display: grid;
          gap: 12px;
          border-top: 1px solid #edf1f5;
          padding-top: 17px;
        }

        .social-info-item {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .social-info-item small {
          color: #8796a5;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: .6px;
        }

        .social-info-item p {
          color: #526579;
          font-size: 13px;
          line-height: 1.6;
          overflow-wrap: anywhere;
        }

        .social-language-tags {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 5px;
        }

        .social-language-tag {
          padding: 6px 10px;
          border-radius: 30px;
          background: #edf8f6;
          color: #087f79;
          font-size: 11px;
          font-weight: 750;
        }

        .social-availability {
          display: inline-block;
          margin-top: 17px;
          padding: 7px 11px;
          border-radius: 30px;
          font-size: 11px;
          font-weight: 800;
          background: #e8f7ee;
          color: #16834a;
        }

        .social-availability.unavailable {
          background: #fff1e8;
          color: #a44b19;
        }

        .social-contact-button {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          width: 100%;
          margin-top: 16px;
          padding: 12px;
          border-radius: 9px;
          background: #153e65;
          color: white;
          text-decoration: none;
          font-size: 13px;
          font-weight: 750;
          transition: background .2s ease;
        }

        .social-contact-button:hover {
          background: #0e9f91;
        }

        .social-error {
          margin-top: 20px;
          padding: 14px;
          border-radius: 10px;
          color: #b42318;
          background: #fff0f0;
          border: 1px solid #ffd6d6;
          font-size: 13px;
        }

        .social-loading {
          padding: 25px;
          text-align: center;
          color: #0e8f84;
          font-weight: 750;
        }

        .social-empty {
          margin-top: 20px;
          padding: 35px 20px;
          text-align: center;
          border-radius: 14px;
          background: #f6f9fc;
          border: 1px dashed #d5e1eb;
        }

        .social-empty span {
          display: block;
          font-size: 38px;
          margin-bottom: 10px;
        }

        .social-empty h3 {
          color: #153e65;
          margin-bottom: 7px;
        }

        .social-empty p {
          color: #718397;
          font-size: 13px;
        }

        .social-notice {
          margin-top: 28px;
          padding: 17px;
          border-radius: 12px;
          background: #edf3f8;
          border: 1px solid #e0e9f0;
          color: #62788b;
          font-size: 12px;
          line-height: 1.8;
        }

        @media(max-width: 850px) {
          .social-filter-grid {
            grid-template-columns: 1fr 1fr;
          }

          .social-workers-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 600px) {
          .social-page {
            padding: 20px 15px 50px;
          }

          .social-hero {
            min-height: 240px;
            padding: 28px 22px;
          }

          .social-hero-icon {
            display: none;
          }

          .social-panel {
            padding: 19px;
            margin-top: 22px;
          }

          .social-panel-heading h2 {
            font-size: 20px;
          }

          .social-filter-grid {
            grid-template-columns: 1fr;
          }

          .social-submit {
            width: 100%;
          }

          .social-worker-card {
            padding: 18px;
          }
        }
      `}</style>

      {/* HERO */}
      <section className="social-hero">
        <div className="social-hero-content">
          <span className="social-hero-tag">
            HEALTHBRIDGE SUPPORT NETWORK
          </span>

          <h1>You're Not Alone. We're Here to Help.</h1>

          <p>
            Connect with our personally appointed social workers
            who can help you find guidance and support.
          </p>
        </div>

        <div className="social-hero-icon">🤝</div>
      </section>

      {/* SEARCH FILTERS */}
      <section className="social-panel">
        <div className="social-panel-heading">
          <div className="social-panel-icon">👥</div>

          <div>
            <h2>Find a Social Worker</h2>
            <p>Choose your preferences to find matching support.</p>
          </div>
        </div>

        <form onSubmit={handleSearch}>
          <div className="social-filter-grid">
            <div className="social-field">
              <label htmlFor="social-language">
                Preferred Language
              </label>

              <input
                id="social-language"
                type="text"
                placeholder="Hindi, Bengali, English..."
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              />
            </div>

            <div className="social-field">
              <label htmlFor="social-gender">
                Gender Preference
              </label>

              <select
                id="social-gender"
                value={gender}
                onChange={(e) => setGender(e.target.value)}
              >
                <option value="">Any Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="social-field">
              <label htmlFor="social-availability">
                Availability
              </label>

              <select
                id="social-availability"
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
              >
                <option value="">Any Availability</option>
                <option value="Available">Available</option>
                <option value="Unavailable">Unavailable</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="social-submit"
          >
            {loading ? "Searching..." : "Find Social Workers →"}
          </button>
        </form>

        {error && (
          <div className="social-error">
            Error: {error}
          </div>
        )}
      </section>

      {/* RESULTS */}
      {loading && (
        <div className="social-loading">
          ⏳ Finding matching social workers...
        </div>
      )}

      {!loading && searched && !error && (
        <>
          {workers.length > 0 ? (
            <>
              <div className="social-results-heading">
                <h2>Matching Social Workers</h2>

                <span className="social-result-count">
                  {workers.length} results found
                </span>
              </div>

              <div className="social-workers-grid">
                {workers.map((worker) => {
                  const languages = (worker.worker_languages || [])
                    .map((item) => item.language)
                    .filter(Boolean);

                  const isAvailable =
                    worker.availability?.toLowerCase() === "available";

                  const initials = (worker.name || "SW")
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toUpperCase();

                  return (
                    <article
                      key={worker.id}
                      className="social-worker-card"
                    >
                      <div className="social-worker-header">
                        <div className="social-worker-avatar">
                          {initials}
                        </div>

                        <div>
                          <h3>
                            {worker.name || "Social Worker"}
                          </h3>

                          {worker.gender && (
                            <p className="social-gender">
                              {worker.gender}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="social-worker-info">
                        {worker.address && (
                          <div className="social-info-item">
                            <small>Location</small>
                            <p>📍 {worker.address}</p>
                          </div>
                        )}

                        {worker.description && (
                          <div className="social-info-item">
                            <small>About</small>
                            <p>{worker.description}</p>
                          </div>
                        )}

                        <div className="social-info-item">
                          <small>Languages</small>

                          {languages.length > 0 ? (
                            <div className="social-language-tags">
                              {languages.map((lang, index) => (
                                <span
                                  key={`${lang}-${index}`}
                                  className="social-language-tag"
                                >
                                  {lang}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <p>Not specified</p>
                          )}
                        </div>
                      </div>

                      <span
                        className={`social-availability ${
                          worker.availability && !isAvailable
                            ? "unavailable"
                            : ""
                        }`}
                      >
                        {worker.availability || "Availability not specified"}
                      </span>

                      {worker.phone && (
                        <a
                          href={`tel:${worker.phone}`}
                          className="social-contact-button"
                        >
                          📞 Contact Social Worker
                        </a>
                      )}
                    </article>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="social-empty">
              <span>🔍</span>
              <h3>No Matching Social Workers Found</h3>
              <p>
                Try changing your language, gender or availability filters.
              </p>
            </div>
          )}
        </>
      )}

      {/* NOTICE */}
      <div className="social-notice">
        <strong>HealthBridge Support Network</strong>
        <br />
        Only active, personally appointed social workers are displayed.
        Availability and contact details should be confirmed directly
        with the concerned social worker.
      </div>
    </div>
  );
}

export default SocialWorker;
