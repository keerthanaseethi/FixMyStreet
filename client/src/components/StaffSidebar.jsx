import { NavLink, useNavigate } from "react-router-dom";
import "../pages/admin/admin.css";

function StaffSidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const name = user?.name || "Staff";

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login", { replace: true });
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <div className="admin-brand-mark">FM</div>
        <div>
          <div className="admin-brand-name">FixMyStreet</div>
          <div className="admin-brand-sub">Staff Console</div>
        </div>
      </div>

      <nav className="admin-nav">
        <NavLink end to="/staff" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Overview</NavLink>
        <NavLink end to="/staff/issues" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Assigned Issues</NavLink>
        <NavLink to="/staff/history" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Work History</NavLink>
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-user">
          <div className="admin-avatar">{name.charAt(0).toUpperCase()}</div>
          <div>
            <div className="admin-user-name">{name}</div>
            <div className="admin-user-role">Staff Member</div>
          </div>
        </div>
        <button type="button" className="admin-logout" onClick={logout}>Logout</button>
      </div>
    </aside>
  );
}

export default StaffSidebar;