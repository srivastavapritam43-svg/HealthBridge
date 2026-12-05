
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyForm = {
  name: "",
  generic_name: "",
  manufacturer: "",
  composition: "",
  dosage_form: "",
  description: "",
  usage_information: "",
  requires_prescription: false,
  source_name: "HealthBridge Admin",
};

function AdminMedicines() {
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [search, setSearch] = useState("");

  async function loadMedicines() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("medicines")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setMedicines(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadMedicines();
  }, []);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function startEdit(medicine) {
    setEditingId(medicine.id);

    setForm({
      name: medicine.name || "",
      generic_name: medicine.generic_name || "",
      manufacturer: medicine.manufacturer || "",
      composition: medicine.composition || "",
      dosage_form: medicine.dosage_form || "",
      description: medicine.description || "",
      usage_information: medicine.usage_information || "",
      requires_prescription: Boolean(medicine.requires_prescription),
      source_name: medicine.source_name || "HealthBridge Admin",
    });

    setError("");
    setMessage("");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Medicine name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const medicineData = {
      name: form.name.trim(),
      generic_name: form.generic_name.trim() || null,
      manufacturer: form.manufacturer.trim() || null,
      composition: form.composition.trim() || null,
      dosage_form: form.dosage_form.trim() || null,
      description: form.description.trim() || null,
      usage_information: form.usage_information.trim() || null,
      requires_prescription: form.requires_prescription,
      source_name: form.source_name.trim() || "HealthBridge Admin",
    };

    try {
      if (editingId) {
        const { error } = await supabase
          .from("medicines")
          .update(medicineData)
          .eq("id", editingId);

        if (error) throw error;

        setMessage("Medicine updated successfully.");
      } else {
        const { error } = await supabase
          .from("medicines")
          .insert({
            ...medicineData,
            is_active: true,
            last_verified_at: null,
          });

        if (error) throw error;

        setMessage("Medicine added successfully.");
      }

      resetForm();
      await loadMedicines();
    } catch (err) {
      setError(err.message || "Unable to save medicine.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(medicine) {
    const { error } = await supabase
      .from("medicines")
      .update({ is_active: !medicine.is_active })
      .eq("id", medicine.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      medicine.is_active
        ? "Medicine deactivated."
        : "Medicine activated."
    );

    await loadMedicines();
  }

  async function markReviewed(medicine) {
    const { error } = await supabase
      .from("medicines")
      .update({ last_verified_at: new Date().toISOString() })
      .eq("id", medicine.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Medicine information review date updated.");
    await loadMedicines();
  }

  async function deleteMedicine(medicine) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${medicine.name}?`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("medicines")
      .delete()
      .eq("id", medicine.id);

    if (error) {
      setError(error.message);
      return;
    }

    if (editingId === medicine.id) {
      resetForm();
    }

    setMessage("Medicine deleted successfully.");
    await loadMedicines();
  }

  const filteredMedicines = medicines.filter((medicine) => {
    const searchText = search.toLowerCase();

    return [
      medicine.name,
      medicine.generic_name,
      medicine.manufacturer,
      medicine.composition,
      medicine.dosage_form,
    ].some((value) =>
      (value || "").toLowerCase().includes(searchText)
    );
  });

  const fields = [
    ["name", "Medicine / Brand Name", true],
    ["generic_name", "Generic Name"],
    ["manufacturer", "Manufacturer"],
    ["composition", "Composition / Ingredients"],
    ["dosage_form", "Dosage Form (Tablet, Capsule, Syrup etc.)"],
    ["source_name", "Information Source"],
  ];

  return (
    <div style={pageStyle}>
      <h1>Manage Medicines</h1>

      <p>
        Manage HealthBridge medicine information and records.
      </p>

      {error && <p style={errorStyle}>{error}</p>}
      {message && <p style={successStyle}>{message}</p>}

      <form onSubmit={handleSubmit} style={formStyle}>
        <h2>{editingId ? "Edit Medicine" : "Add New Medicine"}</h2>

        {fields.map(([name, placeholder, required]) => (
          <input
            key={name}
            name={name}
            type="text"
            placeholder={placeholder}
            value={form[name]}
            onChange={handleChange}
            required={Boolean(required)}
            style={inputStyle}
          />
        ))}

        <textarea
          name="description"
          placeholder="Medicine Description"
          value={form.description}
          onChange={handleChange}
          style={textareaStyle}
        />

        <textarea
          name="usage_information"
          placeholder="Usage Information (general information only)"
          value={form.usage_information}
          onChange={handleChange}
          style={textareaStyle}
        />

        <label style={checkboxLabel}>
          <input
            type="checkbox"
            name="requires_prescription"
            checked={form.requires_prescription}
            onChange={handleChange}
          />
          Requires Prescription
        </label>

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving
            ? "Saving..."
            : editingId
              ? "Update Medicine"
              : "Add Medicine"}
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
        <h2>Medicine Records ({medicines.length})</h2>

        <input
          type="text"
          placeholder="Search medicine, generic name or manufacturer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={inputStyle}
        />

        {loading && <p>Loading medicines...</p>}

        {!loading && filteredMedicines.length === 0 && (
          <p>No medicine records found.</p>
        )}

        {filteredMedicines.map((medicine) => (
          <div key={medicine.id} style={cardStyle}>
            <h3>{medicine.name}</h3>

            <p>
              <strong>Generic Name:</strong>{" "}
              {medicine.generic_name || "Not provided"}
            </p>

            <p>
              <strong>Manufacturer:</strong>{" "}
              {medicine.manufacturer || "Not provided"}
            </p>

            <p>
              <strong>Composition:</strong>{" "}
              {medicine.composition || "Not provided"}
            </p>

            <p>
              <strong>Dosage Form:</strong>{" "}
              {medicine.dosage_form || "Not provided"}
            </p>

            <p>
              <strong>Description:</strong>{" "}
              {medicine.description || "Not provided"}
            </p>

            <p>
              <strong>Usage:</strong>{" "}
              {medicine.usage_information || "Not provided"}
            </p>

            <p>
              <strong>Prescription Required:</strong>{" "}
              {medicine.requires_prescription ? "Yes" : "No"}
            </p>

            <p>
              <strong>Source:</strong>{" "}
              {medicine.source_name || "Not specified"}
            </p>

            <p>
              <strong>Last Reviewed:</strong>{" "}
              {medicine.last_verified_at
                ? new Date(medicine.last_verified_at).toLocaleString()
                : "Not reviewed"}
            </p>

            <p>
              <strong>Status:</strong>{" "}
              {medicine.is_active ? "Active" : "Inactive"}
            </p>

            <button
              onClick={() => startEdit(medicine)}
              style={buttonStyle}
            >
              Edit
            </button>

            <button
              onClick={() => toggleActive(medicine)}
              style={secondaryButton}
            >
              {medicine.is_active ? "Deactivate" : "Activate"}
            </button>

            <button
              onClick={() => markReviewed(medicine)}
              style={secondaryButton}
            >
              Mark Reviewed
            </button>

            <button
              onClick={() => deleteMedicine(medicine)}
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

const textareaStyle = {
  ...inputStyle,
  minHeight: "85px",
  resize: "vertical",
};

const checkboxLabel = {
  display: "flex",
  alignItems: "center",
  gap: "10px",
  margin: "18px 0",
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

export default AdminMedicines;
