import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import API from "../../services/api";
import StaffLayout from "./StaffLayout";

function StaffIssueDetails() {
  const { id } = useParams();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [actionError, setActionError] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState("In Progress");
  const [note, setNote] = useState("");
  const [evidenceType, setEvidenceType] = useState("beforeWork");
  const [evidenceNote, setEvidenceNote] = useState("");
  const [evidenceFile, setEvidenceFile] = useState(null);

  const load = async () => {
    try {
      setLoading(true); setError("");
      const res = await API.get(`/staff/issues/${id}`);
      const found = res.data.issue;
      setIssue(found);
      setStatus(found.status === "Assigned" ? "In Progress" : found.status === "In Progress" ? "Resolved" : found.status);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load issue.");
    } finally { setLoading(false); }
  };

  useEffect(() => { const t = setTimeout(() => load(), 0); return () => clearTimeout(t); }, [id]); // eslint-disable-line

  const nextStatuses = issue?.status === "Assigned" ? ["In Progress"] : issue?.status === "In Progress" ? ["Resolved"] : [];

  const updateStatus = async (e) => {
    e.preventDefault();
    setMsg(""); setActionError("");
    if (!nextStatuses.includes(status)) return setActionError("Invalid status transition for this issue.");
    if (status === "Resolved" && !note.trim()) return setActionError("A resolution note is required.");
    try {
      setSaving(true);
      const res = await API.patch(`/staff/issues/${id}/status`, { status, note: note.trim(), resolutionDetails: status === "Resolved" ? note.trim() : undefined });
      setIssue(res.data.issue);
      setMsg("Status updated successfully.");
      setNote("");
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to update status.");
    } finally { setSaving(false); }
  };

  const uploadEvidence = async (e) => {
    e.preventDefault();
    setMsg(""); setActionError("");
    if (!evidenceFile) return setActionError("Please select an image to upload.");
    try {
      setSaving(true);
      const fd = new FormData();
      fd.append("type", evidenceType);
      fd.append("note", evidenceNote);
      fd.append("image", evidenceFile);
      const res = await API.post(`/staff/issues/${id}/evidence`, fd);
      setIssue(res.data.issue);
      setMsg("Evidence uploaded successfully.");
      setEvidenceNote(""); setEvidenceFile(null);
      e.target.reset();
    } catch (err) {
      setActionError(err.response?.data?.message || "Failed to upload evidence.");
    } finally { setSaving(false); }
  };

  const mapLink = issue?.location?.latitude && issue?.location?.longitude
    ? `https://www.google.com/maps?q=${issue.location.latitude},${issue.location.longitude}`
    : null;

  return (
    <StaffLayout title="Issue Details" subtitle="Update progress and upload work evidence." actions={<Link className="admin-btn secondary" to="/staff/issues">Back</Link>}>
      {loading && <div className="admin-panel admin-loading">Loading issue...</div>}
      {error && !loading && <div className="admin-message error">{error}</div>}
      {issue && !loading && (
        <>
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
              <div><h2 style={{ marginBottom: 4 }}>{issue.title}</h2><div style={{ color: "#64748b" }}>ID: {issue._id}</div></div>
              <span className={`admin-pill ${issue.status}`}>{issue.status}</span>
            </div>
            {issue.image && <img className="admin-image" src={issue.image} alt={issue.title} style={{ marginBottom: 16 }} />}
            <div className="admin-detail-grid">
              <div className="admin-detail-item"><span>Category</span><strong>{issue.category}</strong></div>
              <div className="admin-detail-item"><span>Reporter</span><strong>{issue.reportedBy?.name || "Unknown"} {issue.reportedBy?.email ? `(${issue.reportedBy.email})` : ""}</strong></div>
              <div className="admin-detail-item"><span>Location</span><strong>{issue.location?.address || "N/A"}</strong></div>
              <div className="admin-detail-item"><span>Map</span><strong>{mapLink ? <a className="admin-link-btn" href={mapLink} target="_blank" rel="noreferrer">Open map</a> : "N/A"}</strong></div>
              <div className="admin-detail-item"><span>Department</span><strong>{issue.assignedDepartment?.name || "Not assigned"}</strong></div>
              <div className="admin-detail-item"><span>Reported On</span><strong>{new Date(issue.createdAt).toLocaleString()}</strong></div>
            </div>
            <div style={{ marginTop: 16 }}><div className="admin-detail-item"><span>Description</span><strong style={{ fontWeight: 500 }}>{issue.description}</strong></div></div>
          </div>

          {msg && <div className="admin-message success">{msg}</div>}
          {actionError && <div className="admin-message error">{actionError}</div>}

          <div className="admin-split">
            <div className="admin-panel">
              <h2>Update Status</h2>
              {nextStatuses.length === 0 ? <div className="admin-empty">No further staff status updates are allowed for this issue.</div> : (
                <form className="admin-form" onSubmit={updateStatus}>
                  <div className="field">
                    <label>Next Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)}>
                      {nextStatuses.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="field full">
                    <label>{status === "Resolved" ? "Resolution Note (required)" : "Note (optional)"}</label>
                    <textarea rows="4" value={note} onChange={(e) => setNote(e.target.value)} placeholder={status === "Resolved" ? "Describe the resolution" : "Add progress note"} />
                  </div>
                  <div className="admin-form-actions"><button className="admin-btn" type="submit" disabled={saving}>{saving ? "Saving..." : "Update Status"}</button></div>
                </form>
              )}
            </div>

            <div className="admin-panel">
              <h2>Upload Work Evidence</h2>
              <form className="admin-form" onSubmit={uploadEvidence}>
                <div className="field">
                  <label>Evidence Type</label>
                  <select value={evidenceType} onChange={(e) => setEvidenceType(e.target.value)}>
                    <option value="beforeWork">Before Work</option>
                    <option value="afterWork">After Work</option>
                  </select>
                </div>
                <div className="field">
                  <label>Image</label>
                  <input type="file" accept="image/*" onChange={(e) => setEvidenceFile(e.target.files?.[0] || null)} />
                </div>
                <div className="field full">
                  <label>Note (optional)</label>
                  <textarea rows="3" value={evidenceNote} onChange={(e) => setEvidenceNote(e.target.value)} />
                </div>
                <div className="admin-form-actions"><button className="admin-btn" type="submit" disabled={saving || ["Resolved","Rejected","Withdrawn"].includes(issue.status)}>{saving ? "Uploading..." : "Upload Evidence"}</button></div>
              </form>
            </div>
          </div>

          <div className="admin-panel">
            <h2>Work Evidence</h2>
            <div className="admin-split">
              <div>
                <h3 style={{ marginTop: 0 }}>Before Work</h3>
                {issue.evidence?.beforeWork?.length ? issue.evidence.beforeWork.map((ev, i) => (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <img className="admin-image" src={ev.url} alt="Before work evidence" style={{ maxHeight: 220 }} />
                    <div style={{ fontSize: ".85rem", color: "#64748b", marginTop: 6 }}>{ev.note || "No note"} � {new Date(ev.uploadedAt).toLocaleString()}</div>
                  </div>
                )) : <div className="admin-empty">No before-work evidence.</div>}
              </div>
              <div>
                <h3 style={{ marginTop: 0 }}>After Work</h3>
                {issue.evidence?.afterWork?.length ? issue.evidence.afterWork.map((ev, i) => (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <img className="admin-image" src={ev.url} alt="After work evidence" style={{ maxHeight: 220 }} />
                    <div style={{ fontSize: ".85rem", color: "#64748b", marginTop: 6 }}>{ev.note || "No note"} � {new Date(ev.uploadedAt).toLocaleString()}</div>
                  </div>
                )) : <div className="admin-empty">No after-work evidence.</div>}
              </div>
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
    </StaffLayout>
  );
}

export default StaffIssueDetails;