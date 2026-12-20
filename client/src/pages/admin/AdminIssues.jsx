import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import AdminLayout from "./AdminLayout";

const CATEGORIES = ["", "Roads", "Sanitation", "Water Supply", "Drainage", "Streetlights"];
const STATUSES = ["", "Reported", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected", "Withdrawn"];

function AdminIssues() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const load = async (overrides = {}) => {
    const q = { search, category, status, startDate, endDate, ...overrides };
    try {
      setLoading(true);
      setError("");
      const res = await API.get("/issues", { params: { search: q.search || undefined, category: q.category || undefined, status: q.status || undefined, startDate: q.startDate || undefined, endDate: q.endDate || undefined, limit: 100 } });
      setIssues(res.data.issues || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load issues.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { const t = setTimeout(() => { load(); }, 0); return () => clearTimeout(t); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onFilter = async (e) => { e.preventDefault(); await load(); };

  return (
    <AdminLayout title="Issue Management" subtitle="Search, filter, review, and manage reported issues.">
      <div className="admin-panel">
        <form className="admin-toolbar" onSubmit={onFilter}>
          <input placeholder="Search title or issue ID" value={search} onChange={(e) => setSearch(e.target.value)} />
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.filter(Boolean).map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          <button className="admin-btn" type="submit">Apply</button>
          <button className="admin-btn secondary" type="button" onClick={() => { setSearch(""); setCategory(""); setStatus(""); setStartDate(""); setEndDate(""); load({ search:"", category:"", status:"", startDate:"", endDate:"" }); }}>Reset</button>
        </form>

        {error && <div className="admin-message error">{error}</div>}
        {loading ? <div className="admin-loading">Loading issues...</div> : issues.length === 0 ? <div className="admin-empty">No issues found.</div> : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Status</th>
                  <th>Reporter</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {issues.map((issue) => (
                  <tr key={issue._id}>
                    <td title={issue._id}>{issue.issueRef || issue._id.slice(-8)}</td>
                    <td>{issue.title}</td>
                    <td>{issue.category}</td>
                    <td><span className={`admin-pill ${issue.status}`}>{issue.status}</span></td>
                    <td>{issue.reportedBy?.name || "Unknown"}</td>
                    <td>{new Date(issue.createdAt).toLocaleDateString()}</td>
                    <td><Link className="admin-link-btn" to={`/admin/issues/${issue._id}`}>View</Link></td>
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

export default AdminIssues;