import { useEffect, useState } from "react";
import API from "../../services/api";
import AdminLayout from "./AdminLayout";

const empty = { name: "", email: "", password: "", departmentId: "" };

function AdminStaff() {
  const [staff, setStaff] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      setError("");
      const [usersRes, depRes] = await Promise.all([API.get("/users", { params: { role: "staff" } }), API.get("/departments")]);
      setStaff(usersRes.data.users || []);
      setDepartments(depRes.data.departments || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load staff.");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [usersRes, depRes] = await Promise.all([API.get("/users", { params: { role: "staff" } }), API.get("/departments")]);
        if (mounted) {
          setStaff(usersRes.data.users || []);
          setDepartments(depRes.data.departments || []);
        }
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || "Failed to load staff.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const create = async (e) => {
    e.preventDefault();
    setMsg(""); setError("");
    if (!form.name.trim() || !form.email.trim() || !form.password) return setError("Name, email, and password are required.");
    try {
      setSaving(true);
      const res = await API.post("/users/staff", form);
      setMsg(res.data.message || "Staff account created.");
      setForm(empty);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create staff account.");
    } finally { setSaving(false); }
  };

  const toggleActive = async (id) => {
    setMsg(""); setError("");
    try {
      const res = await API.patch(`/users/${id}/active`);
      setMsg(res.data.message || "Updated.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update account status.");
    }
  };

  const updateDepartment = async (id, departmentId) => {
    setMsg(""); setError("");
    try {
      const res = await API.patch(`/users/staff/${id}`, { departmentId });
      setMsg(res.data.message || "Staff updated.");
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update staff department.");
    }
  };

  return (
    <AdminLayout title="Staff Management" subtitle="Create staff accounts and manage department assignments and access.">
      <div className="admin-panel">
        <h2>Create Staff Account</h2>
        {msg && <div className="admin-message success">{msg}</div>}
        {error && <div className="admin-message error">{error}</div>}
        <form className="admin-form" onSubmit={create}>
          <div className="field"><label>Full Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></div>
          <div className="field"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
          <div className="field"><label>Password</label><input type="password" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required /></div>
          <div className="field"><label>Department</label>
            <select value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })}>
              <option value="">No department (assign later)</option>
              {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.category})</option>)}
            </select>
          </div>
          <div className="admin-form-actions">
            <button className="admin-btn" type="submit" disabled={saving}>{saving ? "Creating..." : "Create Staff Account"}</button>
          </div>
        </form>
      </div>

      <div className="admin-panel">
        <h2>Staff Members</h2>
        {loading ? <div className="admin-loading">Loading staff...</div> : staff.length === 0 ? <div className="admin-empty">No staff members found.</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>Name</th><th>Email</th><th>Department</th><th>Status</th><th>Actions</th></tr></thead>
              <tbody>
                {staff.map((s) => (
                  <tr key={s._id}>
                    <td>{s.name}</td>
                    <td>{s.email}</td>
                    <td>
                      <select value={s.department?._id || ""} onChange={(e) => updateDepartment(s._id, e.target.value)}>
                        <option value="">No department</option>
                        {departments.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
                      </select>
                    </td>
                    <td><span className={`admin-pill ${s.isActive === false ? "Rejected" : "Resolved"}`}>{s.isActive === false ? "Inactive" : "Active"}</span></td>
                    <td>
                      <button className="admin-btn secondary" type="button" onClick={() => toggleActive(s._id)}>
                        {s.isActive === false ? "Activate" : "Deactivate"}
                      </button>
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

export default AdminStaff;