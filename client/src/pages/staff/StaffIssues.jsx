import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import StaffLayout from "./StaffLayout";

const CATEGORIES = ["", "Roads", "Sanitation", "Water Supply", "Drainage", "Streetlights"];
const STATUSES = ["", "Assigned", "In Progress", "Resolved"];

function StaffIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");

  const load = async (overrides = {}) => {
    const q = { search, category, status, ...overrides };
    try {
      setLoading(true); setError("");
      const res = await API.get("/staff/issues", { params: { search: q.search || undefined, category: q.category || undefined, status: q.status || undefined } });
      setIssues(res.data.issues || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load assigned issues.");
    } finally { setLoading(false); }
  };

  useEffect(() => { const t = setTimeout(() => load(), 0); return () => clearTimeout(t); }, []); // eslint-disable-line

  return (
    <StaffLayout title="Assigned Issues" subtitle="View and manage issues assigned to you.">
      <div className="admin-panel">
        <form className="admin-toolbar" onSubmit={(e) => { e.preventDefault(); load(); }}>
          <input placeholder="Search title or issue ID" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}><option value="">All categories</option>{CATEGORIES.filter(Boolean).map(c => <option key={c} value={c}>{c}</option>)}</select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}><option value="">All statuses</option>{STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{s}</option>)}</select>
          <button className="admin-btn" type="submit">Apply</button>
          <button className="admin-btn secondary" type="button" onClick={() => { setSearch(""); setCategory(""); setStatus(""); load({ search: "", category: "", status: "" }); }}>Reset</button>
        </form>
        {error && <div className="admin-message error">{error}</div>}
        {loading ? <div className="admin-loading">Loading issues...</div> : issues.length === 0 ? <div className="admin-empty">No assigned issues found.</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Status</th><th>Reporter</th><th>Updated</th><th>Action</th></tr></thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td>{issue._id.slice(-8)}</td>
                    <td>{issue.title}</td>
                    <td>{issue.category}</td>
                    <td><span className={`admin-pill ${issue.status}`}>{issue.status}</span></td>
                    <td>{issue.reportedBy?.name || "Unknown"}</td>
                    <td>{new Date(issue.updatedAt).toLocaleString()}</td>
                    <td><Link className="admin-link-btn" to={`/staff/issues/${issue._id}`}>Open</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </StaffLayout>
  );
}

export default StaffIssues;