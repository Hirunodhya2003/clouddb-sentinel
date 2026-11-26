import { NavLink, Outlet, useNavigate } from "react-router-dom";
import SPApparelLogo from "../components/branding/SPApparelLogo";
import "../styles/sentinel-layout.css";

export default function MainLayout() {
  const navigate = useNavigate();

  function signOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("permissions");
    navigate("/login", { replace: true });
  }

  return (
    <div className="sentinel-shell">
      <aside className="sentinel-sidebar">
        <div className="sentinel-brand">
          <SPApparelLogo />
        </div>

        <nav className="sentinel-nav" aria-label="Main navigation">
          <div className="sentinel-nav-group">
            <p>Workspace</p>
            <NavLink to="/dashboard" end>Dashboard</NavLink>
            <NavLink to="/customers">Customers</NavLink>
            <NavLink to="/integrity-check">Integrity Check</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Fabric &amp; Accessories</p>
            <NavLink to="/products">Products</NavLink>
            <NavLink to="/categories">Categories</NavLink>
            <NavLink to="/schema-viewer">Schema Viewer</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Access Management</p>
            <NavLink to="/users">Users</NavLink>
            <NavLink to="/roles">Roles &amp; Permissions</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Auditing &amp; DB Admin</p>
            <NavLink to="/audit-logs">Audit Logs</NavLink>
            <NavLink to="/database-admin" end>Database Admin</NavLink>
            <NavLink to="/database-admin/backups">Backup Management</NavLink>
            <NavLink to="/database-admin/recovery-tests">Recovery Tests</NavLink>
            <NavLink to="/settings">System Settings</NavLink>
          </div>
        </nav>

        <button className="sentinel-signout" type="button" onClick={signOut}>
          Sign out
        </button>
      </aside>

      <main className="sentinel-content">
        <Outlet />
      </main>
    </div>
  );
}
