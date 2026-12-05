
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyForm = {
  name: "",
  specialization: "",
  clinic_name: "",
  phone: "",
  address: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  latitude: "",
  longitude: "",
  timings: "",
  source_name: "HealthBridge Admin",
};

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  async function loadDoctors() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("doctors")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setDoctors(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadDoctors();
  }, []);

  function handleChange(e) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function startEdit(doctor) {
    setEditingId(doctor.id);

    setForm({
      name: doctor.name || "",
      specialization: doctor.specialization || "",
      clinic_name: doctor.clinic_name || "",
      phone: doctor.phone || "",
      address: doctor.address || "",
      city: doctor.city || "",
      district: doctor.district || "",
      state: doctor.state || "",
      pincode: doctor.pincode || "",
      latitude: doctor.latitude ?? "",
      longitude: doctor.longitude ?? "",
      timings: doctor.timings || "",
      source_name: doctor.source_name || "HealthBridge Admin",
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim() || !form.specialization.trim()) {
      setError("Doctor name and specialization are required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const doctorData = {
      name: form.name.trim(),
      specialization: form.specialization.trim(),
      clinic_name: form.clinic_name.trim() || null,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      city: form.city.trim() || null,
      district: form.district.trim() || null,
      state: form.state.trim() || null,
      pincode: form.pincode.trim() || null,
      latitude:
        form.latitude === "" ? null : Number(form.latitude),
      longitude:
        form.longitude === "" ? null : Number(form.longitude),
      timings: form.timings.trim() || null,
      source_name: form.source_name.trim() || "HealthBridge Admin",
    };

    if (
      (doctorData.latitude !== null &&
        !Number.isFinite(doctorData.latitude)) ||
      (doctorData.longitude !== null &&
        !Number.isFinite(doctorData.longitude))
    ) {
      setError("Please enter valid latitude and longitude numbers.");
      setSaving(false);
      return;
    }

    try {
      if (editingId) {
        const { error } = await supabase
          .from("doctors")
          .update(doctorData)
          .eq("id", editingId);

        if (error) throw error;

        setMessage("Doctor updated successfully.");
      } else {
        const { error } = await supabase
          .from("doctors")
          .insert({
            ...doctorData,
            is_verified: false,
            is_active: true,
            last_verified_at: null,
          });

        if (error) throw error;

        setMessage(
          "Doctor added successfully. The record is currently unverified."
        );
      }

      resetForm();
      await loadDoctors();
    } catch (err) {
      setError(err.message || "Unable to save doctor.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleVerification(doctor) {
    const newStatus = !doctor.is_verified;

    const updates = {
      is_verified: newStatus,
      last_verified_at: newStatus ? new Date().toISOString() : null,
    };

    const { error } = await supabase
      .from("doctors")
      .update(updates)
      .eq("id", doctor.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      newStatus
        ? "Doctor marked as verified."
        : "Doctor verification removed."
    );

    await loadDoctors();
  }

  async function toggleActive(doctor) {
    const { error } = await supabase
      .from("doctors")
      .update({ is_active: !doctor.is_active })
      .eq("id", doctor.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      doctor.is_active
        ? "Doctor deactivated."
        : "Doctor activated."
    );

    await loadDoctors();
  }

  async function deleteDoctor(doctor) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${doctor.name}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("doctors")
      .delete()
      .eq("id", doctor.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (editingId === doctor.id) {
      resetForm();
    }

    setMessage("Doctor deleted successfully.");
    await loadDoctors();
  }

  const filteredDoctors = doctors.filter((doctor) => {
    const searchText = search.toLowerCase();

    return [
      doctor.name,
      doctor.specialization,
      doctor.clinic_name,
      doctor.city,
      doctor.state,
      doctor.pincode,
    ].some((value) =>
      (value || "").toLowerCase().includes(searchText)
    );
  });

  const fields = [
    ["name", "Doctor Full Name", true],
    ["specialization", "Specialization", true],
    ["clinic_name", "Clinic / Hospital Name"],
    ["phone", "Phone Number"],
    ["address", "Full Address"],
    ["city", "City"],
    ["district", "District"],
    ["state", "State"],
    ["pincode", "PIN Code"],
    ["latitude", "Latitude"],
    ["longitude", "Longitude"],
    ["timings", "Consultation Timings"],
    ["source_name", "Record Source"],
  ];

  return (
    <div style={pageStyle}>
      <h1>Manage Doctors</h1>
      <p>
        Manage HealthBridge database doctors. Live external listings
        are managed separately by the discovery system.
      </p>

      {error && <p style={errorStyle}>{error}</p>}
      {message && <p style={successStyle}>{message}</p>}

      <form onSubmit={handleSubmit} style={formStyle}>
        <h2>{editingId ? "Edit Doctor" : "Add New Doctor"}</h2>

        {fields.map(([name, placeholder, required]) => (
          <input
            key={name}
            name={name}
            type={
              name === "latitude" || name === "longitude"
                ? "number"
                : "text"
            }
            step={
              name === "latitude" || name === "longitude"
                ? "any"
                : undefined
            }
            placeholder={placeholder}
            value={form[name]}
            onChange={handleChange}
            required={Boolean(required)}
            style={inputStyle}
          />
        ))}

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving
            ? "Saving..."
            : editingId
              ? "Update Doctor"
              : "Add Doctor"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            style={secondaryButton}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <section style={{ marginTop: "40px" }}>
        <h2>HealthBridge Doctors ({doctors.length})</h2>

        <input
          type="text"
          placeholder="Search by name, specialty, clinic or city..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        {loading && <p>Loading doctors...</p>}

        {!loading && filteredDoctors.length === 0 && (
          <p>No HealthBridge doctor records found.</p>
        )}

        {filteredDoctors.map((doctor) => (
          <div key={doctor.id} style={cardStyle}>
            <h3>{doctor.name}</h3>

            <p>
              <strong>Specialization:</strong>{" "}
              {doctor.specialization || "Not provided"}
            </p>

            <p>
              <strong>Clinic:</strong>{" "}
              {doctor.clinic_name || "Not provided"}
            </p>

            <p>
              <strong>Phone:</strong>{" "}
              {doctor.phone || "Not provided"}
            </p>

            <p>
              <strong>Address:</strong>{" "}
              {doctor.address || "Not provided"}
            </p>

            <p>
              <strong>Location:</strong>{" "}
              {[doctor.city, doctor.district, doctor.state, doctor.pincode]
                .filter(Boolean)
                .join(", ") || "Not provided"}
            </p>

            <p>
              <strong>Timings:</strong>{" "}
              {doctor.timings || "Not provided"}
            </p>

            <p>
              <strong>Source:</strong>{" "}
              {doctor.source_name || "Not specified"}
            </p>

            <p>
              <strong>Verification:</strong>{" "}
              {doctor.is_verified ? "Verified" : "Unverified"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {doctor.is_active ? "Active" : "Inactive"}
            </p>

            <button
              onClick={() => startEdit(doctor)}
              style={buttonStyle}
            >
              Edit
            </button>

            <button
              onClick={() => toggleVerification(doctor)}
              style={secondaryButton}
            >
              {doctor.is_verified ? "Unverify" : "Verify"}
            </button>

            <button
              onClick={() => toggleActive(doctor)}
              style={secondaryButton}
            >
              {doctor.is_active ? "Deactivate" : "Activate"}
            </button>

            <button
              onClick={() => deleteDoctor(doctor)}
              style={deleteButton}
            >
              Delete
            </button>
          </div>
        ))}
      </section>
    </div>
  );
}

const pageStyle = {
  maxWidth: "1050px",
  margin: "30px auto",
  padding: "20px",
};

const formStyle = {
  border: "1px solid #ddd",
  borderRadius: "12px",
  padding: "22px",
  marginTop: "25px",
};

const inputStyle = {
  display: "block",
  width: "100%",
  maxWidth: "600px",
  boxSizing: "border-box",
  padding: "12px",
  margin: "12px 0",
  border: "1px solid #ccc",
  borderRadius: "6px",
};

const buttonStyle = {
  padding: "10px 16px",
  background: "#2457a7",
  color: "white",
  border: "none",
  borderRadius: "6px",
  cursor: "pointer",
  margin: "8px 8px 0 0",
};

const secondaryButton = {
  ...buttonStyle,
  background: "#555",
};

const deleteButton = {
  ...buttonStyle,
  background: "#c62828",
};

const cardStyle = {
  border: "1px solid #ddd",
  borderRadius: "10px",
  padding: "18px",
  margin: "15px 0",
};

const errorStyle = {
  color: "#c62828",
  background: "#ffebee",
  padding: "10px",
  borderRadius: "6px",
};

const successStyle = {
  color: "#216e39",
  background: "#e8f5e9",
  padding: "10px",
  borderRadius: "6px",
};

export default AdminDoctors;
