import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../../services/api";
import AdminLayout from "./AdminLayout";

function AdminIssueDetails() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [departmentId, setDepartmentId] = useState("");
  const [staffId, setStaffId] = useState("");
  const [status, setStatus] = useState("Under Review");
  const [note, setNote] = useState("");

  const load = async () => {
    try {
      setLoading(true);
      setError("");
      const [issueRes, depRes, staffRes] = await Promise.all([
        API.get(`/issues/${id}`),
        API.get("/departments"),
        API.get("/users", { params: { role: "staff" } }),
      ]);
      const found = issueRes.data.issue;
      setIssue(found);
      setDepartments(depRes.data.departments || []);
      setStaff((staffRes.data.users || []).filter((u) => u.isActive !== false));
      setDepartmentId(found.assignedDepartment?._id || "");
      setStaffId(found.assignedTo?._id || "");
      setStatus(found.status === "Reported" ? "Under Review" : found.status);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load issue details.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { const t = setTimeout(() => { load(); }, 0); return () => clearTimeout(t); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const staffForDept = staff.filter((s) => !departmentId || String(s.department?._id || s.department) === String(departmentId));

  const assign = async (e) => {
    e.preventDefault();
    setMsg(""); setActionError("");
    if (!departmentId || !staffId) return setActionError("Select both a department and a staff member.");
    try {
      setSaving(true);
      const res = await API.patch(`/issues/${id}/assign`, { departmentId, staffId });
      setIssue(res.data.issue);
      setMsg("Issue assigned successfully.");
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to assign issue.");
    } finally { setSaving(false); }
  };

  const updateStatus = async (e) => {
    e.preventDefault();
    setMsg(""); setActionError("");
    if (status === "Rejected" && !note.trim()) return setActionError("Please provide a rejection reason.");
    try {
      setSaving(true);
      await API.patch(`/issues/${id}/status`, { status, note: note.trim() });
      setMsg("Issue status updated successfully.");
      setNote("");
      await load();
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to update status.");
    } finally { setSaving(false); }
  };

  return (
    <AdminLayout title="Issue Details" subtitle="Review issue information and take administrative action." actions={<Link className="admin-btn secondary" to="/admin/issues">Back to Issues</Link>}>
      {loading && <div className="admin-panel admin-loading">Loading issue...</div>}
      {error && !loading && <div className="admin-message error">{error}</div>}
      {issue && !loading && (
        <>
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div>
                <h2 style={{ marginBottom: 4 }}>{issue.title}</h2>
                <div style={{ color: "#64748b" }}>ID: {issue._id}{issue.issueRef ? ` (${issue.issueRef})` : ""}</div>
              </div>
              <span className={`admin-pill ${issue.status}`}>{issue.status}</span>
            </div>
            {issue.image && <img className="admin-image" src={issue.image} alt={issue.title} style={{ marginBottom: 16 }} />}
            <div className="admin-detail-grid">
              <div className="admin-detail-item"><span>Category</span><strong>{issue.category}</strong></div>
              <div className="admin-detail-item"><span>Reported On</span><strong>{new Date(issue.createdAt).toLocaleString()}</strong></div>
              <div className="admin-detail-item"><span>Reporter</span><strong>{issue.reportedBy?.name || "Unknown"} {issue.reportedBy?.email ? `(${issue.reportedBy.email})` : ""}</strong></div>
              <div className="admin-detail-item"><span>Location</span><strong>{issue.location?.address || "N/A"}</strong></div>
              <div className="admin-detail-item"><span>Coordinates</span><strong>{issue.location?.latitude}, {issue.location?.longitude}</strong></div>
              <div className="admin-detail-item"><span>Upvotes</span><strong>{issue.upvotes?.length || 0}</strong></div>
              <div className="admin-detail-item"><span>Assigned Department</span><strong>{issue.assignedDepartment?.name || "Not assigned"}</strong></div>
              <div className="admin-detail-item"><span>Assigned Staff</span><strong>{issue.assignedTo?.name || "Not assigned"}</strong></div>
            </div>
            <div style={{ marginTop: 16 }}>
              <div className="admin-detail-item"><span>Description</span><strong style={{ fontWeight: 500 }}>{issue.description}</strong></div>
            </div>
          </div>

          {msg && <div className="admin-message success">{msg}</div>}
          {actionError && <div className="admin-message error">{actionError}</div>}

          <div className="admin-split">
            <div className="admin-panel">
              <h2>Assign Issue</h2>
              <form className="admin-form" onSubmit={assign}>
                <div className="field">
                  <label>Department</label>
                  <select value={departmentId} onChange={(e) => { setDepartmentId(e.target.value); setStaffId(""); }}>
                    <option value="">Select department</option>
                    {departments.map((d) => <option key={d._id} value={d._id}>{d.name} ({d.category})</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Staff Member</label>
                  <select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                    <option value="">Select staff</option>
                    {staffForDept.map((s) => <option key={s._id} value={s._id}>{s.name} ({s.email})</option>)}
                  </select>
                </div>
                <div className="admin-form-actions">
                  <button className="admin-btn" type="submit" disabled={saving || issue.status === "Withdrawn" || issue.status === "Resolved" || issue.status === "Rejected"}>Assign Issue</button>
                </div>
              </form>
            </div>

            <div className="admin-panel">
              <h2>Review / Update Status</h2>
              <form className="admin-form" onSubmit={updateStatus}>
                <div className="field">
                  <label>Status</label>
                  <select value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="Under Review">Under Review</option>`n                    <option value="Closed">Closed (confirm resolution)</option>
                    <option value="Assigned">Assigned</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                  </select>
                </div>
                <div className="field full">
                  <label>Note / Rejection Reason {status === "Rejected" ? "(required)" : "(optional)"}</label>
                  <textarea rows="4" value={note} onChange={(e) => setNote(e.target.value)} placeholder={status === "Rejected" ? "Provide a reason for rejection" : "Add a note"} />
                </div>
                <div className="admin-form-actions">
                  <button className="admin-btn" type="submit" disabled={saving || issue.status === "Withdrawn"}>Update Status</button>
                </div>
              </form>
            </div>
          </div>

          <div className="admin-panel">
            <h2>Status History</h2>
            {issue.statusHistory?.length ? (
              <div className="admin-timeline">
                {[...issue.statusHistory].sort((a,b) => new Date(b.updatedAt)-new Date(a.updatedAt)).map((h, i) => (
                  <div className="admin-timeline-item" key={i}>
                    <div><strong>{h.status}</strong></div>
                    <div>{h.note || "No note provided."}</div>
                    <div className="meta">{h.updatedBy?.name ? `By ${h.updatedBy.name}` : "System/User"} - {new Date(h.updatedAt).toLocaleString()}</div>
                  </div>
                ))}
              </div>
            ) : <div className="admin-empty">No status history yet.</div>}
          </div>
        </>
      )}
    </AdminLayout>
  );
}

export default AdminIssueDetails;