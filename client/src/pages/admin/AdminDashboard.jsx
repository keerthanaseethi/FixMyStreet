import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import AdminLayout from "./AdminLayout";
import IssuesMap from "../../components/IssuesMap";

function StatCard({ label, value, tone = "" }) {
  return (
    <div className={`admin-card ${tone}`}>
      <div className="admin-card-label">{label}</div>
      <div className="admin-card-value">{value}</div>
    </div>
  );
}

function StatusChart({ statusCounts }) {
  const entries = [
    ["Reported", statusCounts.Reported || 0],
    ["Under Review", statusCounts["Under Review"] || 0],
    ["Assigned", statusCounts.Assigned || 0],
    ["In Progress", statusCounts["In Progress"] || 0],
    ["Resolved", statusCounts.Resolved || 0],
    ["Rejected", statusCounts.Rejected || 0],
  ];
  const max = Math.max(1, ...entries.map(([, v]) => v));
  return (
    <div className="chart-wrap" aria-label="Issues by status chart">
      {entries.map(([label, value]) => (
        <div className="chart-bar-col" key={label}>
          <div className="chart-bar-val">{value}</div>
          <div className="chart-bar" style={{ height: `${Math.max(6, (value / max) * 160)}px` }} title={`${label}: ${value}`} />
          <div className="chart-bar-label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        setLoading(true);
        const res = await API.get("/users/stats");
        setStats(res.data.stats);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard statistics.");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return (
    <AdminLayout title="Dashboard Overview" subtitle="Monitor issue progress and platform activity from live database data.">
      {loading && <div className="admin-panel admin-loading">Loading statistics...</div>}
      {error && !loading && <div className="admin-message error">{error}</div>}
      {stats && !loading && (
        <>
          <div className="admin-grid">
            <StatCard label="Total Reported Issues" value={stats.totalIssues} />
            <StatCard label="Pending Issues" value={stats.pendingIssues} tone="warn" />
            <StatCard label="Under Review" value={stats.underReviewIssues} tone="info" />
            <StatCard label="Assigned Issues" value={stats.assignedIssues} tone="info" />
            <StatCard label="In Progress" value={stats.inProgressIssues} tone="warn" />
            <StatCard label="Resolved Issues" value={stats.resolvedIssues} tone="success" />
            <StatCard label="Rejected Issues" value={stats.rejectedIssues} tone="danger" />
            <StatCard label="Total Registered Citizens" value={stats.totalCitizens} />
            <StatCard label="Total Staff Members" value={stats.totalStaff} />
          </div>

          <div className="admin-split">
            <div className="admin-panel">
              <h2>Issues by Status</h2>
              <StatusChart statusCounts={stats.statusCounts || {}} />
            </div>
            <div className="admin-panel">
              <h2>Quick Actions</h2>
              <p style={{ color: "#64748b", marginTop: 0 }}>Manage the platform using the sections below.</p>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                <Link className="admin-btn" to="/admin/issues">Manage Issues</Link>
                <Link className="admin-btn secondary" to="/admin/departments">Departments</Link>
                <Link className="admin-btn secondary" to="/admin/staff">Staff</Link>
              </div>
              <div style={{ marginTop: 18, fontSize: ".92rem", color: "#475569" }}>
                <div><strong>Resolved rate:</strong> {stats.totalIssues ? Math.round((stats.resolvedIssues / stats.totalIssues) * 100) : 0}%</div>
                <div style={{ marginTop: 8 }}><strong>Open workload:</strong> {stats.pendingIssues + stats.underReviewIssues + stats.assignedIssues + stats.inProgressIssues}</div>
              </div>
            </div>
          </div>
          <IssuesMap detailsBasePath="/admin/issues" title="All Issues Map" />
        </>
      )}
    </AdminLayout>
  );
}

export default AdminDashboard;