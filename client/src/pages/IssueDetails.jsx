
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../services/api";
import CitizenSidebar from "../components/CitizenSidebar";
import "./IssueDetails.css";

function IssueDetails() {
  const { id } = useParams();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState("");
  const [upvoteCount, setUpvoteCount] = useState(0);
  const [isUpvoted, setIsUpvoted] = useState(false);
  const [withdrawMessage, setWithdrawMessage] = useState("");
  const [withdrawError, setWithdrawError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userId = user?._id || user?.id || user?.userId;

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchIssue = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await API.get(`/issues/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const fetchedIssue = response.data.issue || response.data;

        setIssue(fetchedIssue);
        setUpvoteCount(fetchedIssue.upvotes?.length || 0);

        setIsUpvoted(
          fetchedIssue.upvotes?.some(
            (vote) => String(vote._id || vote) === String(userId)
          ) || false
        );

      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load issue details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchIssue();
  }, [id, token, userId]);

  const reporterId = issue?.reportedBy?._id || issue?.reportedBy;

  const isOwner =
    issue &&
    userId &&
    reporterId &&
    String(userId) === String(reporterId);

  const canWithdraw =
    isOwner &&
    ["Reported", "Under Review"].includes(issue?.status) &&
    !issue?.assignedTo &&
    !issue?.assignedDepartment;

  // Toggle upvote
  const handleUpvote = async () => {
    try {
      setActionLoading(true);
      setWithdrawError("");

      const response = await API.post(
        `/issues/${id}/upvote`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setUpvoteCount(response.data.upvoteCount);
      setIsUpvoted(response.data.hasUpvoted);

    } catch (err) {
      setWithdrawError(
        err.response?.data?.message || "Failed to update upvote."
      );
    } finally {
      setActionLoading(false);
    }
  };

  // Withdraw issue
  const handleWithdraw = async () => {
    if (!canWithdraw) {
      setWithdrawError("This issue cannot be withdrawn at this time.");
      return;
    }
    const confirmed = window.confirm("Are you sure you want to withdraw this issue?");
    if (!confirmed) return;
    const reason = window.prompt("Please provide a reason for withdrawing this issue:");
    if (!reason || !reason.trim()) {
      setWithdrawError("A withdrawal reason is required.");
      return;
    }
    try {
      setActionLoading(true);
      setWithdrawError("");
      setWithdrawMessage("");
      const response = await API.patch('/issues/' + id + '/withdraw', { reason: reason.trim() });
      setIssue(response.data.issue);
      setWithdrawMessage("Issue successfully withdrawn.");
    } catch (err) {
      setWithdrawError(err.response?.data?.message || "Failed to withdraw issue.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfirmResolution = async () => {
    try {
      setActionLoading(true); setWithdrawError(""); setWithdrawMessage("");
      const res = await API.patch('/issues/' + id + '/confirm-resolution');
      setIssue(res.data.issue);
      setWithdrawMessage("Resolution confirmed. This issue is now closed.");
    } catch (err) {
      setWithdrawError(err.response?.data?.message || "Failed to confirm resolution.");
    } finally { setActionLoading(false); }
  };

  const handleDisputeResolution = async () => {
    const reason = window.prompt("Please explain why you are disputing this resolution:");
    if (!reason || !reason.trim()) { setWithdrawError("A dispute reason is required."); return; }
    try {
      setActionLoading(true); setWithdrawError(""); setWithdrawMessage("");
      const res = await API.patch('/issues/' + id + '/dispute-resolution', { reason: reason.trim() });
      setIssue(res.data.issue);
      setWithdrawMessage("Resolution dispute submitted. An administrator will review it.");
    } catch (err) {
      setWithdrawError(err.response?.data?.message || "Failed to dispute resolution.");
    } finally { setActionLoading(false); }
  };
  if (loading) {
    return (
      <>
        <CitizenSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          currentRoute={`/issues/${id}`}
        />
        <main className="issue-details-container">
          <p className="details-message">Loading issue details...</p>
        </main>
      </>
    );
  }

  if (error || !issue) {
    return (
      <>
        <CitizenSidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          currentRoute={`/issues/${id}`}
        />
        <main className="issue-details-container">
          <p className="details-error">
            {error || "Issue not found."}
          </p>
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>
        </main>
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        className="sidebar-toggle"
        onClick={() => setSidebarOpen((prev) => !prev)}
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={sidebarOpen}
      >
        <span className="toggle-bar" />
        <span className="toggle-bar" />
        <span className="toggle-bar" />
      </button>

      <CitizenSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentRoute={`/issues/${id}`}
      />

      <main className="issue-details-container">

        <div className="issue-header">
          <Link to="/dashboard" className="back-link">
            ← Back to Dashboard
          </Link>
        </div>

        <div className="details-header">
          <div>
            <h1>{issue.title}</h1>
            <p>{issue.category}{issue.issueRef ? ` ? ${issue.issueRef}` : ""}</p>
          </div>

          <span className="details-status">
            {issue.status}
          </span>
        </div>

        {issue.image && (
          <img
            src={issue.image}
            alt={issue.title}
            className="details-image"
          />
        )}

        <section className="details-section">
          <h2>Issue Description</h2>
          <p>{issue.description}</p>
        </section>

        <section className="details-section">
          <h2>Location Information</h2>
          <p>{issue.location?.address}</p>
          <p>Latitude: {issue.location?.latitude}</p>
          <p>Longitude: {issue.location?.longitude}</p>
        </section>

        <section className="details-section">
          <h2>Assignment Information</h2>
          <p>
            <strong>Department:</strong>{" "}
            {issue.assignedDepartment?.name || "Not assigned yet"}
          </p>
          <p>
            <strong>Assigned Staff:</strong>{" "}
            {issue.assignedTo?.name || "Not assigned yet"}
          </p>
        </section>

        <section className="details-section">
          <h2>Resolution Information</h2>
          <p>
            {issue.resolutionDetails ||
              "No resolution details available yet."}
          </p>
          {issue.status === "Resolved" && issue.citizenConfirmation?.status === "pending" && isOwner && (
            <div style={{ display: "flex", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-primary" onClick={handleConfirmResolution} disabled={actionLoading}>Confirm Resolution</button>
              <button type="button" className="btn btn-warning" onClick={handleDisputeResolution} disabled={actionLoading}>Dispute Resolution</button>
            </div>
          )}
          {issue.citizenConfirmation?.status === "confirmed" && (
            <p style={{ marginTop: 10 }}><strong>Citizen confirmation:</strong> Confirmed</p>
          )}
          {issue.citizenConfirmation?.status === "disputed" && (
            <p style={{ marginTop: 10 }}><strong>Citizen dispute:</strong> {issue.citizenConfirmation.note || "Disputed"}</p>
          )}
        </section>

        <section className="details-section">
          <h2>Work Evidence</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16 }}>
            <div>
              <h3>Before Work</h3>
              {issue.evidence?.beforeWork?.length ? issue.evidence.beforeWork.map((ev, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <img src={ev.url} alt="Before work evidence" style={{ width: "100%", borderRadius: 8 }} />
                  <p style={{ fontSize: ".85rem" }}>{ev.note || "No note"}</p>
                </div>
              )) : <p>No before-work evidence uploaded.</p>}
            </div>
            <div>
              <h3>After Work</h3>
              {issue.evidence?.afterWork?.length ? issue.evidence.afterWork.map((ev, i) => (
                <div key={i} style={{ marginBottom: 10 }}>
                  <img src={ev.url} alt="After work evidence" style={{ width: "100%", borderRadius: 8 }} />
                  <p style={{ fontSize: ".85rem" }}>{ev.note || "No note"}</p>
                </div>
              )) : <p>No after-work evidence uploaded.</p>}
            </div>
          </div>
        </section>

        {issue.withdrawalReason && (
          <section className="details-section">
            <h2>Withdrawal Information</h2>
            <p>{issue.withdrawalReason}</p>
          </section>
        )}

        <section className="details-section">
          <h2>Progress History</h2>

          {issue.statusHistory?.length > 0 ? (
            <div className="timeline">
              {[...issue.statusHistory]
                .sort(
                  (a, b) =>
                    new Date(b.updatedAt) - new Date(a.updatedAt)
                )
                .map((entry, index) => (
                  <div className="timeline-item" key={index}>
                    <h3>{entry.status}</h3>
                    <p>{entry.note || "Status updated."}</p>
                    <small>
                      {new Date(entry.updatedAt).toLocaleString()}
                    </small>
                  </div>
                ))}
            </div>
          ) : (
            <p>No progress updates have been added yet.</p>
          )}
        </section>

        <div className="upvote-section">
          <div className="upvote-header">
            <span>Upvotes: {upvoteCount}</span>

            <button
              type="button"
              className="btn upvote-btn"
              onClick={handleUpvote}
              disabled={actionLoading || issue.status === "Withdrawn"}
            >
              {isUpvoted ? "Remove Upvote" : "Upvote"}
            </button>
          </div>
        </div>

        {canWithdraw && (
          <div className="withdraw-section">
            <button
              type="button"
              className="btn btn-warning"
              onClick={handleWithdraw}
              disabled={actionLoading}
            >
              {actionLoading ? "Please wait..." : "Withdraw Issue"}
            </button>
          </div>
        )}

        {withdrawMessage && (
          <p className="withdraw-message">
            {withdrawMessage}
          </p>
        )}

        {withdrawError && (
          <p className="withdraw-error">
            {withdrawError}
          </p>
        )}

        <Link
          to="/dashboard"
          className="back-link"
          style={{ marginBottom: "20px" }}
        >
          ← Back to Dashboard
        </Link>

      </main>
    </>
  );
}

export default IssueDetails;
