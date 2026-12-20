import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StaffLayout from "./StaffLayout";
import IssuesMap from "../../components/IssuesMap";
import API from "../../services/api";

function Card({ label, value }) {
  return <div className="staff-card"><div className="staff-card-label">{label}</div><div className="staff-card-value">{value}</div></div>;
}

function StaffDashboard() {
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const [sRes, iRes] = await Promise.all([
          API.get("/staff/dashboard-stats"),
          API.get("/staff/issues", { params: { page: 1, limit: 5, sort: "priority" } }),
        ]);
        setStats(sRes.data.stats);
        setIssues(iRes.data.issues || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load staff dashboard.");
      } finally { setLoading(false); }
    })();
  }, []);

  return (
    <StaffLayout title="Staff Dashboard" subtitle="Overview of your assigned work.">
      {error && <div className="admin-message error">{error}</div>}
      {loading ? <div className="admin-loading">Loading dashboard...</div> : (
        <>
          <div className="staff-cards">
            <Card label="Total Assigned" value={stats?.totalAssigned ?? 0} />
            <Card label="In Progress" value={stats?.inProgress ?? 0} />
            <Card label="Resolved" value={stats?.resolved ?? 0} />
            <Card label="Pending" value={stats?.pending ?? 0} />
            <Card label="High Priority" value={stats?.highPriority ?? 0} />
          </div>
          <div className="admin-panel">
            <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "center", marginBottom: 10, flexWrap: "wrap" }}>
              <h2 style={{ margin: 0 }}>Recent Assigned Issues</h2>
              <Link to="/staff/issues" className="admin-btn secondary small">View all</Link>
            </div>
            {issues.length === 0 ? <p style={{ color: "#64748b" }}>No assigned issues.</p> : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead><tr><th>Ref/Title</th><th>Category</th><th>Status</th><th>Priority</th><th>Reported</th></tr></thead>
                  <tbody>
                    {issues.map((i) => (
                      <tr key={i._id}>
                        <td><Link to={`/staff/issues/${i._id}`} style={{ color: "#0369a1", fontWeight: 600 }}>{i.issueRef || i.title}</Link><div style={{ fontSize: ".78rem", color: "#64748b" }}>{i.title}</div></td>
                        <td>{i.category}</td><td>{i.status}</td><td>{i.priority}</td><td>{new Date(i.createdAt).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <IssuesMap detailsBasePath="/staff/issues" title="Assigned Issues Map" endpoint="/staff/issues" extraParams={{ limit: 200 }} />
        </>
      )}
    </StaffLayout>
  );
}
export default StaffDashboard;