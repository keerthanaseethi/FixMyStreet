import { NavLink, useNavigate } from "react-router-dom";
import "../pages/admin/admin.css";

function AdminSidebar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const name = user?.name || "Admin";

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
          <div className="admin-brand-sub">Admin Console</div>
        </div>
      </div>

      <nav className="admin-nav">
        <NavLink end to="/admin" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Overview</NavLink>
        <NavLink to="/admin/issues" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Issues</NavLink>
        <NavLink to="/admin/departments" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Departments</NavLink>
        <NavLink to="/admin/staff" className={({ isActive }) => `admin-nav-link ${isActive ? "active" : ""}`}>Staff</NavLink>
      </nav>

      <div className="admin-sidebar-footer">
        <div className="admin-user">
          <div className="admin-avatar">{name.charAt(0).toUpperCase()}</div>
          <div>
            <div className="admin-user-name">{name}</div>
            <div className="admin-user-role">Administrator</div>
          </div>
        </div>
        <button type="button" className="admin-logout" onClick={logout}>Logout</button>
      </div>
    </aside>
  );
}

export default AdminSidebar;