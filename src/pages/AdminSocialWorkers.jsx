
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyForm = {
  name: "",
  phone: "",
  address: "",
  gender: "",
  description: "",
  availability: "Available",
  languages: "",
};

function AdminSocialWorkers() {
  const [workers, setWorkers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadWorkers() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("social_workers")
      .select(`
        id,
        name,
        phone,
        address,
        gender,
        description,
        availability,
        is_active,
        worker_languages (
          id,
          language
        )
      `)
      .order("created_at", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setWorkers(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadWorkers();
  }, []);

  function handleChange(e) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  function startEdit(worker) {
    setEditingId(worker.id);

    setForm({
      name: worker.name || "",
      phone: worker.phone || "",
      address: worker.address || "",
      gender: worker.gender || "",
      description: worker.description || "",
      availability: worker.availability || "Available",
      languages: (worker.worker_languages || [])
        .map((item) => item.language)
        .join(", "),
    });

    setMessage("");
    setError("");
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Worker name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const workerData = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        gender: form.gender,
        description: form.description.trim(),
        availability: form.availability,
      };

      let workerId = editingId;

      if (editingId) {
        const { error } = await supabase
          .from("social_workers")
          .update(workerData)
          .eq("id", editingId);

        if (error) throw error;

        const { error: deleteLanguageError } = await supabase
          .from("worker_languages")
          .delete()
          .eq("worker_id", editingId);

        if (deleteLanguageError) throw deleteLanguageError;
      } else {
        const { data, error } = await supabase
          .from("social_workers")
          .insert({
            ...workerData,
            is_active: true,
          })
          .select("id")
          .single();

        if (error) throw error;

        workerId = data.id;
      }

      const languages = [
        ...new Set(
          form.languages
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean)
        ),
      ];

      if (languages.length > 0) {
        const languageRows = languages.map((language) => ({
          worker_id: workerId,
          language,
        }));

        const { error } = await supabase
          .from("worker_languages")
          .insert(languageRows);

        if (error) throw error;
      }

      setMessage(
        editingId
          ? "Social worker updated successfully."
          : "Social worker added successfully."
      );

      resetForm();
      await loadWorkers();
    } catch (err) {
      setError(err.message || "Unable to save social worker.");
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(worker) {
    const { error } = await supabase
      .from("social_workers")
      .update({ is_active: !worker.is_active })
      .eq("id", worker.id);

    if (error) {
      setError(error.message);
    } else {
      setMessage("Worker status updated.");
      await loadWorkers();
    }
  }

  async function deleteWorker(worker) {
    if (!window.confirm(`Delete ${worker.name}?`)) return;

    setError("");
    setMessage("");

    try {
      const { error: languageError } = await supabase
        .from("worker_languages")
        .delete()
        .eq("worker_id", worker.id);

      if (languageError) throw languageError;

      const { error: workerError } = await supabase
        .from("social_workers")
        .delete()
        .eq("id", worker.id);

      if (workerError) throw workerError;

      setMessage("Social worker deleted successfully.");

      if (editingId === worker.id) {
        resetForm();
      }

      await loadWorkers();
    } catch (err) {
      setError(err.message || "Unable to delete worker.");
    }
  }

  return (
    <div style={{ maxWidth: "1000px", margin: "30px auto", padding: "20px" }}>
      <h1>Manage Social Workers</h1>

      <p>Add, edit, activate or remove your appointed social workers.</p>

      {error && <p style={{ color: "red" }}>{error}</p>}
      {message && <p style={{ color: "green" }}>{message}</p>}

      <form
        onSubmit={handleSubmit}
        style={{
          border: "1px solid #ddd",
          borderRadius: "12px",
          padding: "22px",
          marginTop: "25px",
        }}
      >
        <h2>{editingId ? "Edit Social Worker" : "Add Social Worker"}</h2>

        <input
          name="name"
          placeholder="Worker full name"
          value={form.name}
          onChange={handleChange}
          required
          style={inputStyle}
        />

        <input
          name="phone"
          placeholder="Phone number"
          value={form.phone}
          onChange={handleChange}
          style={inputStyle}
        />

        <input
          name="address"
          placeholder="Address / Location"
          value={form.address}
          onChange={handleChange}
          style={inputStyle}
        />

        <select
          name="gender"
          value={form.gender}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="">Select Gender</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Other">Other</option>
        </select>

        <textarea
          name="description"
          placeholder="Worker description"
          value={form.description}
          onChange={handleChange}
          style={{ ...inputStyle, minHeight: "80px" }}
        />

        <select
          name="availability"
          value={form.availability}
          onChange={handleChange}
          style={inputStyle}
        >
          <option value="Available">Available</option>
          <option value="Unavailable">Unavailable</option>
        </select>

        <input
          name="languages"
          placeholder="Languages (comma separated, e.g. Hindi, Bengali)"
          value={form.languages}
          onChange={handleChange}
          style={inputStyle}
        />

        <button type="submit" disabled={saving} style={buttonStyle}>
          {saving
            ? "Saving..."
            : editingId
              ? "Update Worker"
              : "Add Worker"}
        </button>

        {editingId && (
          <button
            type="button"
            onClick={resetForm}
            style={{ ...buttonStyle, background: "#666", marginLeft: "10px" }}
          >
            Cancel Edit
          </button>
        )}
      </form>

      <h2 style={{ marginTop: "35px" }}>
        Appointed Workers ({workers.length})
      </h2>

      {loading && <p>Loading workers...</p>}

      {!loading && workers.length === 0 && (
        <p>No social workers have been added yet.</p>
      )}

      {workers.map((worker) => (
        <div key={worker.id} style={cardStyle}>
          <h3>{worker.name}</h3>

          <p><strong>Phone:</strong> {worker.phone || "Not provided"}</p>
          <p><strong>Address:</strong> {worker.address || "Not provided"}</p>
          <p><strong>Gender:</strong> {worker.gender || "Not specified"}</p>
          <p><strong>Availability:</strong> {worker.availability || "Not specified"}</p>

          <p>
            <strong>Languages:</strong>{" "}
            {(worker.worker_languages || [])
              .map((item) => item.language)
              .join(", ") || "Not specified"}
          </p>

          <p>
            <strong>Status:</strong>{" "}
            {worker.is_active ? "Active" : "Inactive"}
          </p>

          <button onClick={() => startEdit(worker)} style={buttonStyle}>
            Edit
          </button>

          <button
            onClick={() => toggleActive(worker)}
            style={{ ...buttonStyle, background: "#555", marginLeft: "8px" }}
          >
            {worker.is_active ? "Deactivate" : "Activate"}
          </button>

          <button
            onClick={() => deleteWorker(worker)}
            style={{ ...buttonStyle, background: "#c62828", marginLeft: "8px" }}
          >
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}

const inputStyle = {
  display: "block",
  width: "100%",
  maxWidth: "500px",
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
  marginTop: "8px",
};

const cardStyle = {
  border: "1px solid #ddd",
  borderRadius: "10px",
  padding: "18px",
  marginBottom: "15px",
};

export default AdminSocialWorkers;
