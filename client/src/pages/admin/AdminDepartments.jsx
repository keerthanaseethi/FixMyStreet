import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "./AdminLayout";

const CATEGORIES = ["Roads", "Sanitation", "Water Supply", "Drainage", "Streetlights"];
const empty = { name: "", description: "", category: "Roads", contactEmail: "" };

function AdminDepartments() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setError("");
      const res = await API.get("/departments");
      setDepartments(res.data.departments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load departments.");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await API.get("/departments");
        if (mounted) setDepartments(res.data.departments || []);
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || "Failed to load departments.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    if (!form.name.trim() || !form.category) return setError("Department name and category are required.");
    try {
      setSaving(true);
      if (editingId) {
        const res = await API.put(`/departments/${editingId}`, form);
        setMsg(res.data.message || "Department updated.");
      } else {
        const res = await API.post("/departments", form);
        setMsg(res.data.message || "Department created.");
      }
      setForm(empty); setEditingId(null); await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to save department.");
    } finally { setSaving(false); }
  };

  const startEdit = (d) => { setEditingId(d._id); setForm({ name: d.name || "", description: d.description || "", category: d.category || "Roads", contactEmail: d.contactEmail || "" }); setMsg(""); setError(""); };
  const remove = async (id) => {
    if (!window.confirm("Delete this department? This is only allowed when it is not assigned.")) return;
    setMsg(""); setError("");
    try {
      const res = await API.delete(`/departments/${id}`);
      setMsg(res.data.message || "Department deleted.");
      if (editingId === id) { setEditingId(null); setForm(empty); }
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete department.");
    }
  };

  return (
    <AdminLayout title="Department Management" subtitle="Create and manage municipal departments and their issue categories.">
      <div className="admin-panel">
        <h2>{editingId ? "Edit Department" : "Create Department"}</h2>
        {msg && <div className="admin-message success">{msg}</div>}
        {error && <div className="admin-message error">{error}</div>}
        <form className="admin-form" onSubmit={submit}>
          <div className="field"><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="field"><label>Category</label><select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}</select></div>
          <div className="field"><label>Contact Email</label><input type="email" value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></div>
          <div className="field full"><label>Description</label><textarea rows="3" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <div className="admin-form-actions">
            <button className="admin-btn" type="submit" disabled={saving}>{saving ? "Saving..." : editingId ? "Update Department" : "Create Department"}</button>
            {editingId && <button type="button" className="admin-btn secondary" onClick={() => { setEditingId(null); setForm(empty); }}>Cancel</button>}
          </div>
        </form>
      </div>

      <div className="admin-panel">
        <h2>All Departments</h2>
        {loading ? <div className="admin-loading">Loading departments...</div> : departments.length === 0 ? <div className="admin-empty">No departments found.</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Category</th><th>Contact Email</th><th>Actions</th></tr></thead>
              <tbody>
                {departments.map((d) => (
                  <tr key={d._id}>
                    <td>{d.name}</td>
                    <td>{d.category}</td>
                    <td>{d.contactEmail || "-"}</td>
                    <td style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button className="admin-btn secondary" type="button" onClick={() => startEdit(d)}>Edit</button>
                      <button className="admin-btn danger" type="button" onClick={() => remove(d._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default AdminDepartments;