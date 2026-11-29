import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  Database,
  FileSearch,
  HardDriveDownload,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  RefreshCcw,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import SPApparelLogo from "../components/branding/SPApparelLogo";
import CommandPalette from "../components/layout/CommandPalette";
import "../styles/sentinel-layout.css";

const ROUTE_TITLES = {
  "/dashboard": "Executive Dashboard",
  "/products": "Fabric & Accessories Catalog",
  "/categories": "Material Categories",
  "/customers": "Global Buyers & Customers",
  "/schema-viewer": "Database Schema & ERD",
  "/integrity-check": "Data Integrity Verification",
  "/users": "Workspace Users",
  "/roles": "Roles & Permissions Matrix",
  "/audit-logs": "Immutable Audit Logs",
  "/database-admin": "Database Administration Center",
  "/database-admin/backups": "Backup Management & History",
  "/database-admin/recovery-tests": "Disaster Recovery Testing",
  "/settings": "System & Admin Settings",
};

export default function MainLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [cmdOpen, setCmdOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(true);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    fetch("/api/v1/health")
      .then((res) => setApiOnline(res.ok))
      .catch(() => setApiOnline(false));
  }, [location.pathname]);

  function signOut() {
    localStorage.removeItem("token");
    localStorage.removeItem("permissions");
    navigate("/login", { replace: true });
  }

  const pageTitle =
    ROUTE_TITLES[location.pathname] ||
    Object.entries(ROUTE_TITLES).find(([prefix]) => location.pathname.startsWith(prefix + "/"))?.[1] ||
    "CloudDB Sentinel";

  return (
    <div className="sentinel-shell">
      <aside className="sentinel-sidebar">
        <div className="sentinel-brand">
          <SPApparelLogo />
        </div>

        <nav className="sentinel-nav" aria-label="Main navigation">
          <div className="sentinel-nav-group">
            <p>Workspace</p>
            <NavLink to="/dashboard" end><LayoutDashboard size={16} /> Dashboard</NavLink>
            <NavLink to="/customers"><Users size={16} /> Customers</NavLink>
            <NavLink to="/integrity-check"><ShieldCheck size={16} /> Integrity Check</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Fabric &amp; Accessories</p>
            <NavLink to="/products"><Package size={16} /> Products</NavLink>
            <NavLink to="/categories"><Layers size={16} /> Categories</NavLink>
            <NavLink to="/schema-viewer"><Database size={16} /> Schema Viewer</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Access Control</p>
            <NavLink to="/users"><Users size={16} /> Users</NavLink>
            <NavLink to="/roles"><KeyRound size={16} /> Roles &amp; Permissions</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Auditing &amp; DB Admin</p>
            <NavLink to="/audit-logs"><FileSearch size={16} /> Audit Logs</NavLink>
            <NavLink to="/database-admin" end><Database size={16} /> Database Admin</NavLink>
            <NavLink to="/database-admin/backups"><HardDriveDownload size={16} /> Backup Management</NavLink>
            <NavLink to="/database-admin/recovery-tests"><RefreshCcw size={16} /> Recovery Tests</NavLink>
            <NavLink to="/settings"><Settings size={16} /> System Settings</NavLink>
          </div>
        </nav>

        <button className="sentinel-signout" type="button" onClick={signOut}>
          <LogOut size={16} /> Sign out
        </button>
      </aside>

      <div className="sentinel-main-column">
        <header className="sentinel-topbar">
          <div className="sentinel-topbar-left">
            <span className="sentinel-org-pill">S.P. Apparels Ltd.</span>
            <span className="sentinel-topbar-sep">/</span>
            <strong className="sentinel-topbar-title">{pageTitle}</strong>
          </div>

          <div className="sentinel-topbar-right">
            <button
              type="button"
              className="sentinel-cmd-trigger"
              onClick={() => setCmdOpen(true)}
            >
              <Search size={14} />
              <span>Quick Jump…</span>
              <kbd>Ctrl K</kbd>
            </button>

            <span
              className={`sentinel-health-pill ${apiOnline ? "online" : "offline"}`}
              title="Live FastAPI & Database health status"
            >
              <Activity size={13} />
              {apiOnline ? "System Healthy" : "API Offline"}
            </span>
          </div>
        </header>

        <main className="sentinel-content">
          <Outlet />
        </main>
      </div>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
