import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../services/api";
import StaffLayout from "./StaffLayout";

function StaffHistory() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await API.get("/staff/issues");
        if (mounted) setIssues((res.data.issues || []).filter((i) => (i.statusHistory || []).length > 0));
      } catch (err) {
        if (mounted) setError(err.response?.data?.message || "Failed to load work history.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <StaffLayout title="Work History" subtitle="Review status updates and progress history for your assigned issues.">
      <div className="admin-panel">
        {error && <div className="admin-message error">{error}</div>}
        {loading ? <div className="admin-loading">Loading history...</div> : issues.length === 0 ? <div className="admin-empty">No work history found.</div> : (
          <div className="admin-timeline">
            {issues.map((issue) => (
              <div className="admin-timeline-item" key={issue._id}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: 10, flexWrap: "wrap" }}>
                  <div><strong>{issue.title}</strong> <span style={{ color: "#64748b" }}>({issue._id.slice(-8)})</span></div>
                  <Link className="admin-link-btn" to={`/staff/issues/${issue._id}`}>Open</Link>
                </div>
                <div style={{ marginTop: 6, fontSize: ".9rem", color: "#475569" }}>Current status: <span className={`admin-pill ${issue.status}`}>{issue.status}</span></div>
                <div className="meta" style={{ marginTop: 8 }}>
                  Last update: {new Date(issue.updatedAt).toLocaleString()} � {(issue.statusHistory?.[issue.statusHistory.length - 1]?.note) || "No note"}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </StaffLayout>
  );
}

export default StaffHistory;