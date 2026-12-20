import { Link, useNavigate } from "react-router-dom";

function Navbar({ hideAuthActions = false }) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <nav className={`navbar ${hideAuthActions ? "brand-only" : ""}`}>
      <Link to="/" className="brand">
        <svg className="brand-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
          <circle cx="12" cy="10" r="3" />
        </svg>
        FixMyStreet
      </Link>

      {!hideAuthActions && user && (
        <div className="auth-actions">
          <span className="welcome-text">Welcome, {user.name}</span>
          <button type="button" className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
}

export default Navbar;
