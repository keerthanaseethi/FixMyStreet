import { useEffect, useState } from "react";
import { Link  } from "react-router-dom";
import API from "../services/api";
import CitizenSidebar from "../components/CitizenSidebar";
import IssuesMap from "../components/IssuesMap";
import "./CitizenDashboard.css";

const CATEGORIES = [
  "Roads",
  "Sanitation",
  "Water Supply",
  "Drainage",
  "Streetlights",
];

const STATUSES = [
  "Reported",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
  "Rejected",
];

const IN_PROGRESS_STATUSES = ["Under Review", "Assigned", "In Progress"];

function CitizenDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Search & filter state
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Mobile sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showMap, setShowMap] = useState(false);

  // Logged-in user (stored by Login / Register in localStorage)
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userName = user?.name || "Citizen";

  //const navigate = useNavigate();

  // Fetch the citizen's own reports using the existing Axios service
  // and the existing JWT stored in localStorage.
  useEffect(() => {
    const fetchMyIssues = async () => {
      try {
        const token = localStorage.getItem("token");
        const config = token
          ? { headers: { Authorization: `Bearer ${token}` } }
          : {};

        const response = await API.get("/issues/my-issues", config);
        setIssues(response.data.issues || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load your reported issues."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMyIssues();
  }, []);

  // Search matches title, description, or location address.
  // Filters work together with search.
  const filteredIssues = issues.filter((issue) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      issue.title?.toLowerCase().includes(term) ||
      issue.description?.toLowerCase().includes(term) ||
      issue.location?.address?.toLowerCase().includes(term);

    const matchesCategory =
      categoryFilter === "all" || issue.category === categoryFilter;
    const matchesStatus =
      statusFilter === "all" || issue.status === statusFilter;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Statistics calculated dynamically from the citizen's actual reports.
  const totalReports = issues.length;
  const reportedCount = issues.filter(
    (issue) => issue.status === "Reported"
  ).length;
  const inProgressCount = issues.filter((issue) =>
    IN_PROGRESS_STATUSES.includes(issue.status)
  ).length;
  const resolvedCount = issues.filter(
    (issue) => issue.status === "Resolved"
  ).length;

  const shortId = (id) => (id ? id.slice(-8) : id);
  const s = (count) => (count === 1 ? "" : "s");

  return (
    <div className="dashboard-app">
      {/* Mobile sidebar toggle */}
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

      {/* Sidebar navigation - using reusable component */}
      <CitizenSidebar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        currentRoute="/dashboard"
      />

      <main className="dashboard-content">
        {/* Header */}
        <header className="dashboard-header">
          <div className="greeting">
            <h1>Welcome back, <span>{userName}</span>!</h1>
            <p>
              Track and manage the public infrastructure issues you have reported.
            </p>
          </div>
          <Link to="/report-issue" className="btn btn-primary report-btn">
            Report New Issue
          </Link>
        </header>

        {/* Statistics */}
        <section className="stats-section" aria-labelledby="stats-title">
          <h2 className="visually-hidden" id="stats-title">
            Your impact at a glance
          </h2>
          <div className="stats-grid">
            <div className="stat-card">
              <span className="stat-label">Total Reports</span>
              <span className="stat-value">{totalReports}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Reported</span>
              <span className="stat-value">{reportedCount}</span>
            </div>
            <div className="stat-card stat-in-progress">
              <span className="stat-label">In Progress</span>
              <span className="stat-value">{inProgressCount}</span>
              <span className="stat-hint">
                (Under Review, Assigned, In Progress)
              </span>
            </div>
            <div className="stat-card stat-resolved">
              <span className="stat-label">Resolved</span>
              <span className="stat-value">{resolvedCount}</span>
            </div>
          </div>
        </section>

        {/* Search & filters */}
        <section className="filters-section" aria-labelledby="filters-title">
          <h2 className="visually-hidden" id="filters-title">
            Search and filter reports
          </h2>
          <div className="filters-bar">
            <div className="filter-group">
              <label htmlFor="search" className="filter-label">
                Search reports
              </label>
              <input
                type="text"
                id="search"
                className="filter-input"
                placeholder="Title, description or location…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                aria-label="Search reports by title, description or location"
              />
            </div>

            <div className="filter-group">
              <label htmlFor="category" className="filter-label">
                Category
              </label>
              <select
                id="category"
                className="filter-select"
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
              >
                <option value="all">All categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label htmlFor="status" className="filter-label">
                Status
              </label>
              <select
                id="status"
                className="filter-select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter by status"
              >
                <option value="all">All statuses</option>
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        <section className="reports-section" aria-label="Location discovery">
          <div className="section-header">
            <h2>Issues Near You (Map)</h2>
            <button type="button" className="btn btn-outline" onClick={() => setShowMap((v) => !v)}>{showMap ? "Hide Map" : "Show Map"}</button>
          </div>
          {showMap && <IssuesMap detailsBasePath="/issues" title="Public Issues Map" />}
        </section>

        {/* My Reports */}
        <section className="reports-section" aria-labelledby="reports-title">
          <div className="section-header">
            <h2 id="reports-title">My Reported Issues</h2>
            <span className="result-count">
              {filteredIssues.length} report{s(filteredIssues.length)}
            </span>
          </div>

          {loading && (
            <div className="loading-state" role="status" aria-label="Loading">
              <p>Loading your reports…</p>
            </div>
          )}

          {error && !loading && (
            <div className="error-state">
              <p>{error}</p>
            </div>
          )}

          {!loading &&
            !error &&
            filteredIssues.length === 0 && (
            <div className="empty-state">
              <p className="empty-title">No matching reports</p>
              <p className="empty-desc">
                Try adjusting your search or filters, or report a new issue.
              </p>
              <Link to="/report-issue" className="btn btn-outline">
                Report New Issue
              </Link>
            </div>
          )}

          {!loading &&
            !error &&
            filteredIssues.length > 0 && (
            <ul className="reports-list" role="list">
              {filteredIssues.map((issue) => (
                <li key={issue._id} className="report-card">
                  <div className="report-image">
                    {issue.image ? (
                      <img
                        src={issue.image}
                        alt={issue.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="image-placeholder" aria-hidden="true">
                        <svg viewBox="0 0 24 24">
                          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span>No image</span>
                      </div>
                    )}
                  </div>
                  <div className="report-content">
                    <div className="report-meta">
                      <span className="category-tag">{issue.category}</span>
                      <span className="issue-id">Issue #{shortId(issue._id)}</span>
                    </div>
                    <h3 className="report-title">{issue.title}</h3>
                    <p className="report-desc">
                      {issue.description}
                    </p>
                    <div className="report-details">
                      <span className="detail-item">
                        <span className="detail-label">Location</span>
                        <span className="detail-value">
                          {issue.location?.address || "Not provided"}
                        </span>
                      </span>
                      <span className="detail-item">
                        <span className="detail-label">Reported</span>
                        <span className="detail-value">
                          {new Date(issue.createdAt).toLocaleDateString()}
                        </span>
                      </span>
                    </div>
                    <span
                      className={`status-badge status-${issue.status
                        .toLowerCase()
                        .replace(/\s+/g, "-")}`}
                    >
                      {issue.status}
                    </span>
                    <Link
                      to={`/issues/${issue._id}`}
                      className="btn btn-outline view-details"
                    >
                      View Details
                    </Link>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}

export default CitizenDashboard;