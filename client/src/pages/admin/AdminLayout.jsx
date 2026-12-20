import AdminSidebar from "../../components/AdminSidebar";
import "./admin.css";

function AdminLayout({ title, subtitle, children, actions }) {
  return (
    <div className="admin-shell">
      <AdminSidebar />
      <main className="admin-main">
        <div className="admin-header">
          <div>
            <h1>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  );
}

export default AdminLayout;