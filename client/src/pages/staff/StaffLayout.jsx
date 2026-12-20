import StaffSidebar from "../../components/StaffSidebar";
import "../admin/admin.css";

function StaffLayout({ title, subtitle, children, actions }) {
  return (
    <div className="admin-shell">
      <StaffSidebar />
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

export default StaffLayout;