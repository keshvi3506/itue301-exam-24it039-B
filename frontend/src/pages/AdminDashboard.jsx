import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../AuthContext";

const API = import.meta.env.VITE_API_URL;
const emptyForm = { name: "", specialization: "", consultationFee: "", email: "", phone: "", password: "" };

export default function AdminDashboard() {
  const { token } = useAuth();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadDoctors = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`${API}/doctors`);
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to load doctors");
      setDoctors(data.doctors || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadDoctors(); }, [loadDoctors]);

  function handleChange(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  async function handleCreate(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);
    try {
      const response = await fetch(`${API}/doctors/admin`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, consultationFee: Number(form.consultationFee), isAvailable: true })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to add doctor");
      setMessage(`${data.message}. Doctor can log in using the email and password you entered.`);
      setForm(emptyForm);
      await loadDoctors();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleAvailability(doctor) {
    setMessage("");
    setError("");
    try {
      const response = await fetch(`${API}/doctors/admin/${doctor._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ isAvailable: !doctor.isAvailable })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to update doctor");
      setDoctors((current) => current.map((item) => item._id === doctor._id ? data.doctor : item));
      setMessage(`${doctor.name}'s availability updated.`);
    } catch (err) {
      setError(err.message);
    }
  }

  const inputStyle = { width: "100%", boxSizing: "border-box", padding: "12px", border: "1px solid #d7e1e8", borderRadius: "8px", marginTop: "6px" };
  const fieldStyle = { display: "block", marginBottom: "14px", fontWeight: 600, color: "#29445a" };

  return (
    <main style={{ maxWidth: 1050, margin: "32px auto", padding: "0 20px" }}>
      <h1>Admin Dashboard</h1>
      <p>Manage clinic doctors, their login accounts and availability.</p>

      {message && <p role="status" style={{ color: "#087f58", background: "#e9f8f1", padding: 12, borderRadius: 8 }}>{message}</p>}
      {error && <p role="alert" style={{ color: "#b42318", background: "#fff0ef", padding: 12, borderRadius: 8 }}>{error}</p>}

      <section style={{ background: "white", padding: 24, borderRadius: 14, boxShadow: "0 4px 18px #18344d12", margin: "24px 0" }}>
        <h2>Add New Doctor</h2>
        <form onSubmit={handleCreate}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 12 }}>
            <label style={fieldStyle}>Doctor name<input style={inputStyle} name="name" value={form.name} onChange={handleChange} required /></label>
            <label style={fieldStyle}>Specialization<input style={inputStyle} name="specialization" value={form.specialization} onChange={handleChange} required /></label>
            <label style={fieldStyle}>Consultation fee (₹100–₹5000)<input style={inputStyle} type="number" name="consultationFee" min="100" max="5000" value={form.consultationFee} onChange={handleChange} required /></label>
            <label style={fieldStyle}>Doctor email<input style={inputStyle} type="email" name="email" value={form.email} onChange={handleChange} required /></label>
            <label style={fieldStyle}>Phone (10 digits)<input style={inputStyle} type="tel" name="phone" pattern="[0-9]{10}" maxLength="10" value={form.phone} onChange={handleChange} required /></label>
            <label style={fieldStyle}>Temporary password (min 6 chars)<input style={inputStyle} type="password" name="password" minLength="6" value={form.password} onChange={handleChange} required /></label>
          </div>
          <button type="submit" disabled={saving} style={{ background: "#087f87", color: "white", border: 0, padding: "12px 22px", borderRadius: 8, fontWeight: 700, cursor: "pointer" }}>
            {saving ? "Adding doctor..." : "Add Doctor"}
          </button>
        </form>
      </section>

      <section style={{ background: "white", padding: 24, borderRadius: 14, boxShadow: "0 4px 18px #18344d12" }}>
        <h2>Doctor Directory</h2>
        {loading ? <p>Loading doctors...</p> : doctors.length === 0 ? <p>No doctors found.</p> : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
              <thead><tr>{["Doctor", "Specialization", "Fee", "Availability", "Action"].map((heading) => <th key={heading} style={{ padding: 12, borderBottom: "1px solid #dce5eb" }}>{heading}</th>)}</tr></thead>
              <tbody>{doctors.map((doctor) => (
                <tr key={doctor._id}>
                  <td style={{ padding: 12, borderBottom: "1px solid #edf1f4" }}>{doctor.name}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid #edf1f4" }}>{doctor.specialization}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid #edf1f4" }}>₹{doctor.consultationFee}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid #edf1f4" }}>{doctor.isAvailable ? "Available" : "Unavailable"}</td>
                  <td style={{ padding: 12, borderBottom: "1px solid #edf1f4" }}><button type="button" onClick={() => toggleAvailability(doctor)}>{doctor.isAvailable ? "Mark unavailable" : "Mark available"}</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
