import { Link, useNavigate } from "react-router-dom";
import "./CitizenSidebar.css";

function CitizenSidebar({ sidebarOpen, setSidebarOpen, currentRoute }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const userName = user?.name || "Citizen";

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  const handleNavigate = () => {
    setSidebarOpen(false);
  };

  return (
    <aside
      className={`sidebar ${sidebarOpen ? "open" : ""}`}
      role="navigation"
      aria-label="Main navigation"
    >
      <div className="brand">
        <Link to="/dashboard" className="brand-link" onClick={() => setSidebarOpen(false)}>
          <svg className="brand-icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
            <circle cx="12" cy="10" r="3" />
          </svg>
          <span className="brand-text">FixMyStreet</span>
        </Link>
      </div>

      <nav className="sidebar-nav">
        <Link
          to="/dashboard"
          className={`nav-link ${currentRoute === "/dashboard" ? "active" : ""}`}
          onClick={handleNavigate}
          aria-current={currentRoute === "/dashboard" ? "page" : undefined}
        >
          <span className="nav-icon">⌂</span>
          <span>Dashboard</span>
        </Link>

        <Link
          to="/report-issue"
          className={`nav-link ${currentRoute === "/report-issue" ? "active" : ""}`}
          onClick={handleNavigate}
          aria-current={currentRoute === "/report-issue" ? "page" : undefined}
        >
          <span className="nav-icon">＋</span>
          <span>Report New Issue</span>
        </Link>

        <Link
          to="/dashboard"
          className="nav-link"
          onClick={handleNavigate}
        >
          <span className="nav-icon">▤</span>
          <span>My Reports</span>
        </Link>

        {user && (
          <div className="user-info">
            <span className="user-name">{userName}</span>
            <button className="logout-btn" onClick={handleLogout}>
              Logout
            </button>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar">{userName.charAt(0).toUpperCase()}</div>
          <div className="user-details">
            <span className="user-name">{userName}</span>
            <span className="user-role">Citizen</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default CitizenSidebar;