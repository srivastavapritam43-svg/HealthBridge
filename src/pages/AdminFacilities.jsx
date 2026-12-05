
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyForm = {
  name: "",
  facility_type: "clinic",
  address: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  phone: "",
  source_name: "HealthBridge Admin",
  source_id: "",
  source_url: "",
};

function AdminFacilities() {
  const [facilities, setFacilities] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadFacilities();
  }, []);

  async function loadFacilities() {
    setLoading(true);

    const { data, error } = await supabase
      .from("health_facilities")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Facilities loading failed: " + error.message);
    } else {
      setFacilities(data || []);
    }

    setLoading(false);
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  function editFacility(facility) {
    setEditingId(facility.id);

    setForm({
      name: facility.name || "",
      facility_type: facility.facility_type || "clinic",
      address: facility.address || "",
      city: facility.city || "",
      district: facility.district || "",
      state: facility.state || "",
      pincode: facility.pincode || "",
      phone: facility.phone || "",
      source_name: facility.source_name || "",
      source_id: facility.source_id || "",
      source_url: facility.source_url || "",
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      alert("Please enter facility name.");
      return;
    }

    setSaving(true);

    const facilityData = {
      name: form.name.trim(),
      facility_type: form.facility_type,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      district: form.district.trim() || null,
      state: form.state.trim() || null,
      pincode: form.pincode.trim() || null,
      phone: form.phone.trim() || null,
      source_name: form.source_name.trim() || null,
      source_id: form.source_id.trim() || null,
      source_url: form.source_url.trim() || null,
      updated_at: new Date().toISOString(),
    };

    let result;

    if (editingId) {
      result = await supabase
        .from("health_facilities")
        .update(facilityData)
        .eq("id", editingId);
    } else {
      result = await supabase
        .from("health_facilities")
        .insert({
          ...facilityData,
          verification_status: "unverified",
          is_active: true,
          last_verified_at: null,
        });
    }

    if (result.error) {
      alert("Save failed: " + result.error.message);
    } else {
      alert(editingId ? "Facility updated!" : "Facility added!");
      resetForm();
      await loadFacilities();
    }

    setSaving(false);
  }

  async function changeVerification(facility, newStatus) {
    if (newStatus === "verified") {
      const confirmed = window.confirm(
        "Have you independently checked this facility's identity and details?"
      );

      if (!confirmed) return;
    }

    const { error } = await supabase
      .from("health_facilities")
      .update({
        verification_status: newStatus,
        last_verified_at:
          newStatus === "verified" ? new Date().toISOString() : null,
        updated_at: new Date().toISOString(),
      })
      .eq("id", facility.id);

    if (error) {
      alert(error.message);
    } else {
      await loadFacilities();
    }
  }

  async function toggleActive(facility) {
    const { error } = await supabase
      .from("health_facilities")
      .update({
        is_active: !facility.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", facility.id);

    if (error) {
      alert(error.message);
    } else {
      await loadFacilities();
    }
  }

  async function deleteFacility(id) {
    if (!window.confirm("Are you sure you want to delete this facility?")) {
      return;
    }

    const { error } = await supabase
      .from("health_facilities")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Delete failed: " + error.message);
    } else {
      alert("Facility deleted.");
      await loadFacilities();
    }
  }

  const filteredFacilities = facilities.filter((facility) =>
    [
      facility.name,
      facility.facility_type,
      facility.address,
      facility.city,
      facility.district,
      facility.state,
      facility.pincode,
      facility.phone,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "35px auto", padding: "20px" }}>
      <h1>Facility Management</h1>
      <p>Manage clinics, hospitals and diagnostic centres.</p>

      <form
        onSubmit={handleSubmit}
        style={{
          background: "#fff",
          padding: "25px",
          borderRadius: "12px",
          border: "1px solid #ddd",
          marginTop: "25px",
        }}
      >
        <h2>{editingId ? "Edit Facility" : "Add New Facility"}</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "15px",
          }}
        >
          <input
            name="name"
            placeholder="Facility Name *"
            value={form.name}
            onChange={handleChange}
            required
            style={inputStyle}
          />

          <select
            name="facility_type"
            value={form.facility_type}
            onChange={handleChange}
            style={inputStyle}
          >
            <option value="clinic">Clinic</option>
            <option value="hospital">Hospital</option>
            <option value="diagnostic_center">Diagnostic Centre</option>
          </select>

          {[
            ["address", "Full Address"],
            ["city", "City"],
            ["district", "District"],
            ["state", "State"],
            ["pincode", "PIN Code"],
            ["phone", "Phone Number"],
            ["source_name", "Source Name"],
            ["source_id", "Source ID"],
            ["source_url", "Source URL"],
          ].map(([name, placeholder]) => (
            <input
              key={name}
              name={name}
              placeholder={placeholder}
              value={form[name]}
              onChange={handleChange}
              style={inputStyle}
            />
          ))}
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button type="submit" className="login-btn" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Update Facility"
              : "Add Facility"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div style={{ marginTop: "35px" }}>
        <h2>All Facilities ({filteredFacilities.length})</h2>

        <input
          placeholder="Search by name, type, city, state or PIN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ ...inputStyle, width: "100%", margin: "10px 0 20px" }}
        />

        {loading ? (
          <p>Loading facilities...</p>
        ) : filteredFacilities.length === 0 ? (
          <p>No facilities found.</p>
        ) : (
          filteredFacilities.map((facility) => (
            <div
              key={facility.id}
              style={{
                background: "#fff",
                padding: "20px",
                marginBottom: "15px",
                border: "1px solid #ddd",
                borderRadius: "10px",
              }}
            >
              <h3>{facility.name}</h3>

              <p>
                <b>Type:</b> {facility.facility_type}
              </p>
              <p>
                <b>Address:</b> {facility.address || "Not available"}
              </p>
              <p>
                <b>Location:</b>{" "}
                {[
                  facility.city,
                  facility.district,
                  facility.state,
                  facility.pincode,
                ]
                  .filter(Boolean)
                  .join(", ") || "Not available"}
              </p>
              <p>
                <b>Phone:</b> {facility.phone || "Not available"}
              </p>
              <p>
                <b>Source:</b> {facility.source_name || "Not specified"}
              </p>
              <p>
                <b>Verification:</b> {facility.verification_status}
              </p>
              <p>
                <b>Status:</b> {facility.is_active ? "Active" : "Inactive"}
              </p>
              <p>
                <b>Last Verified:</b>{" "}
                {facility.last_verified_at
                  ? new Date(facility.last_verified_at).toLocaleString()
                  : "Not verified"}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button onClick={() => editFacility(facility)}>
                  Edit
                </button>

                <button
                  onClick={() =>
                    changeVerification(
                      facility,
                      facility.verification_status === "verified"
                        ? "unverified"
                        : "verified"
                    )
                  }
                >
                  {facility.verification_status === "verified"
                    ? "Unverify"
                    : "Verify"}
                </button>

                <button onClick={() => toggleActive(facility)}>
                  {facility.is_active ? "Deactivate" : "Activate"}
                </button>

                <button
                  onClick={() => deleteFacility(facility.id)}
                  style={{ color: "red" }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

const inputStyle = {
  width: "100%",
  padding: "12px",
  boxSizing: "border-box",
  border: "1px solid #ccc",
  borderRadius: "7px",
};

export default AdminFacilities;
