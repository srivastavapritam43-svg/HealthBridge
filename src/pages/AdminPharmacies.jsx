
import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";

const emptyForm = {
  name: "",
  address: "",
  phone: "",
  city: "",
  district: "",
  state: "",
  pincode: "",
  latitude: "",
  longitude: "",
  source_name: "HealthBridge Admin",
};

function AdminPharmacies() {
  const [pharmacies, setPharmacies] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadPharmacies();
  }, []);

  async function loadPharmacies() {
    setLoading(true);

    const { data, error } = await supabase
      .from("pharmacies")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      alert("Pharmacy loading failed: " + error.message);
    } else {
      setPharmacies(data || []);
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

  function editPharmacy(pharmacy) {
    setEditingId(pharmacy.id);

    setForm({
      name: pharmacy.name || "",
      address: pharmacy.address || "",
      phone: pharmacy.phone || "",
      city: pharmacy.city || "",
      district: pharmacy.district || "",
      state: pharmacy.state || "",
      pincode: pharmacy.pincode || "",
      latitude: pharmacy.latitude ?? "",
      longitude: pharmacy.longitude ?? "",
      source_name: pharmacy.source_name || "",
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
      alert("Please enter pharmacy name.");
      return;
    }

    setSaving(true);

    const pharmacyData = {
      name: form.name.trim(),
      address: form.address.trim() || null,
      phone: form.phone.trim() || null,
      city: form.city.trim() || null,
      district: form.district.trim() || null,
      state: form.state.trim() || null,
      pincode: form.pincode.trim() || null,
      latitude:
        form.latitude === "" ? null : Number(form.latitude),
      longitude:
        form.longitude === "" ? null : Number(form.longitude),
      source_name: form.source_name.trim() || null,
    };

    let result;

    if (editingId) {
      result = await supabase
        .from("pharmacies")
        .update(pharmacyData)
        .eq("id", editingId);
    } else {
      result = await supabase
        .from("pharmacies")
        .insert({
          ...pharmacyData,
          is_verified: false,
          is_active: true,
          last_verified_at: null,
        });
    }

    if (result.error) {
      alert("Save failed: " + result.error.message);
    } else {
      alert(editingId ? "Pharmacy updated!" : "Pharmacy added!");
      resetForm();
      await loadPharmacies();
    }

    setSaving(false);
  }

  async function toggleActive(pharmacy) {
    const { error } = await supabase
      .from("pharmacies")
      .update({ is_active: !pharmacy.is_active })
      .eq("id", pharmacy.id);

    if (error) {
      alert(error.message);
    } else {
      await loadPharmacies();
    }
  }

  async function toggleVerification(pharmacy) {
    const newStatus = !pharmacy.is_verified;

    if (
      newStatus &&
      !window.confirm(
        "Have you independently checked this pharmacy's identity and details before verifying it?"
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("pharmacies")
      .update({
        is_verified: newStatus,
        last_verified_at: newStatus ? new Date().toISOString() : null,
      })
      .eq("id", pharmacy.id);

    if (error) {
      alert(error.message);
    } else {
      await loadPharmacies();
    }
  }

  async function markReviewed(pharmacy) {
    if (
      !window.confirm(
        "Confirm that you have actually reviewed this pharmacy's information?"
      )
    ) {
      return;
    }

    const { error } = await supabase
      .from("pharmacies")
      .update({ last_verified_at: new Date().toISOString() })
      .eq("id", pharmacy.id);

    if (error) {
      alert(error.message);
    } else {
      await loadPharmacies();
    }
  }

  async function deletePharmacy(id) {
    if (!window.confirm("Are you sure you want to delete this pharmacy?")) {
      return;
    }

    const { error } = await supabase
      .from("pharmacies")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Delete failed: " + error.message);
    } else {
      alert("Pharmacy deleted.");
      await loadPharmacies();
    }
  }

  const filteredPharmacies = pharmacies.filter((pharmacy) =>
    [
      pharmacy.name,
      pharmacy.address,
      pharmacy.phone,
      pharmacy.city,
      pharmacy.district,
      pharmacy.state,
      pharmacy.pincode,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div style={{ maxWidth: "1100px", margin: "35px auto", padding: "20px" }}>
      <h1>Pharmacy Management</h1>
      <p>Add, edit and manage HealthBridge pharmacy records.</p>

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
        <h2>{editingId ? "Edit Pharmacy" : "Add New Pharmacy"}</h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: "15px",
          }}
        >
          {[
            ["name", "Pharmacy Name *"],
            ["address", "Full Address"],
            ["phone", "Phone Number"],
            ["city", "City"],
            ["district", "District"],
            ["state", "State"],
            ["pincode", "PIN Code"],
            ["latitude", "Latitude"],
            ["longitude", "Longitude"],
            ["source_name", "Source Name"],
          ].map(([name, placeholder]) => (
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
              required={name === "name"}
              style={{
                width: "100%",
                padding: "12px",
                boxSizing: "border-box",
                border: "1px solid #ccc",
                borderRadius: "7px",
              }}
            />
          ))}
        </div>

        <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
          <button type="submit" className="login-btn" disabled={saving}>
            {saving
              ? "Saving..."
              : editingId
              ? "Update Pharmacy"
              : "Add Pharmacy"}
          </button>

          {editingId && (
            <button type="button" onClick={resetForm}>
              Cancel Edit
            </button>
          )}
        </div>
      </form>

      <div style={{ marginTop: "35px" }}>
        <h2>All Pharmacies ({filteredPharmacies.length})</h2>

        <input
          type="text"
          placeholder="Search pharmacy, city, phone or PIN code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{
            width: "100%",
            padding: "13px",
            boxSizing: "border-box",
            margin: "10px 0 20px",
            border: "1px solid #ccc",
            borderRadius: "7px",
          }}
        />

        {loading ? (
          <p>Loading pharmacies...</p>
        ) : filteredPharmacies.length === 0 ? (
          <p>No pharmacies found.</p>
        ) : (
          filteredPharmacies.map((pharmacy) => (
            <div
              key={pharmacy.id}
              style={{
                background: "#fff",
                padding: "20px",
                marginBottom: "15px",
                border: "1px solid #ddd",
                borderRadius: "10px",
              }}
            >
              <h3>{pharmacy.name}</h3>

              <p><b>Address:</b> {pharmacy.address || "Not available"}</p>
              <p><b>Phone:</b> {pharmacy.phone || "Not available"}</p>
              <p>
                <b>Location:</b>{" "}
                {[pharmacy.city, pharmacy.district, pharmacy.state, pharmacy.pincode]
                  .filter(Boolean)
                  .join(", ") || "Not available"}
              </p>
              <p><b>Source:</b> {pharmacy.source_name || "Not specified"}</p>

              <p>
                <b>Verification:</b>{" "}
                {pharmacy.is_verified ? "Verified" : "Unverified"}
              </p>

              <p>
                <b>Status:</b>{" "}
                {pharmacy.is_active ? "Active" : "Inactive"}
              </p>

              <p>
                <b>Last Reviewed:</b>{" "}
                {pharmacy.last_verified_at
                  ? new Date(pharmacy.last_verified_at).toLocaleString()
                  : "Not reviewed"}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                <button onClick={() => editPharmacy(pharmacy)}>
                  Edit
                </button>

                <button onClick={() => toggleVerification(pharmacy)}>
                  {pharmacy.is_verified ? "Unverify" : "Verify"}
                </button>

                <button onClick={() => toggleActive(pharmacy)}>
                  {pharmacy.is_active ? "Deactivate" : "Activate"}
                </button>

                <button onClick={() => markReviewed(pharmacy)}>
                  Mark Reviewed
                </button>

                <button
                  onClick={() => deletePharmacy(pharmacy.id)}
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

export default AdminPharmacies;
