import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  Boxes,
  Building2,
  Database,
  FileSearch,
  HardDriveDownload,
  History,
  KeyRound,
  Layers,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  RefreshCcw,
  RotateCcw,
  Search,
  Settings,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  SwatchBook,
  Truck,
  Users,
  X,
} from "lucide-react";
import SPApparelLogo from "../components/branding/SPApparelLogo";
import CommandPalette from "../components/layout/CommandPalette";
import "../styles/sentinel-layout.css";

const ROUTE_TITLES = {
  "/dashboard": "Executive Dashboard",
  "/inventory": "Fabric & Accessories Stock Levels",
  "/inventory/low-stock": "Low Stock & Reorder Alerts",
  "/inventory/history": "Inventory Valuation & Stock History",
  "/products": "Fabrics & Accessories Catalog",
  "/variants": "GSM / Size & Colour Variants",
  "/categories": "Material Categories",
  "/stock-movements": "Stock Movements Ledger",
  "/stock-adjustments": "Stock Adjustments & Reconciliation",
  "/stock-returns": "Material & Buyer Returns",
  "/suppliers": "Fabric & Trim Suppliers",
  "/buyers": "Apparel Export Buyers",
  "/customers": "Apparel Export Buyers",
  "/purchases": "Procurement & Purchase Orders",
  "/schema-viewer": "Database Schema & ERD",
  "/integrity-check": "Data Integrity Verification",
  "/profile": "My Owner Profile & Security",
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
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [apiOnline, setApiOnline] = useState(true);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [location.pathname]);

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
      {mobileNavOpen && (
        <div
          className="sentinel-mobile-backdrop"
          onClick={() => setMobileNavOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sentinel-sidebar ${mobileNavOpen ? "open" : ""}`}>
        <div className="sentinel-brand">
          <SPApparelLogo />
          <button
            type="button"
            className="sentinel-mobile-close"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="sentinel-nav" aria-label="Main navigation">
          <div className="sentinel-nav-group">
            <p>Overview</p>
            <NavLink to="/dashboard" end><LayoutDashboard size={16} /> Dashboard</NavLink>
            <NavLink to="/integrity-check"><ShieldCheck size={16} /> Integrity Check</NavLink>
            <NavLink to="/schema-viewer"><Database size={16} /> Schema Viewer</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Fabric &amp; Accessories Inventory</p>
            <NavLink to="/inventory" end><Boxes size={16} /> Stock Levels</NavLink>
            <NavLink to="/inventory/low-stock"><AlertTriangle size={16} /> Low Stock Alerts</NavLink>
            <NavLink to="/inventory/history"><History size={16} /> Stock History</NavLink>
            <NavLink to="/products"><Package size={16} /> Fabrics &amp; Accessories</NavLink>
            <NavLink to="/variants"><SwatchBook size={16} /> GSM &amp; Colour Variants</NavLink>
            <NavLink to="/categories"><Layers size={16} /> Material Categories</NavLink>
            <NavLink to="/stock-movements"><ArrowLeftRight size={16} /> Stock Movements</NavLink>
            <NavLink to="/stock-adjustments"><SlidersHorizontal size={16} /> Stock Adjustments</NavLink>
            <NavLink to="/stock-returns"><RotateCcw size={16} /> Returns</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Suppliers &amp; Buyers</p>
            <NavLink to="/suppliers"><Truck size={16} /> Suppliers</NavLink>
            <NavLink to="/buyers"><Building2 size={16} /> Buyers</NavLink>
            <NavLink to="/purchases"><ShoppingBag size={16} /> Purchase Orders</NavLink>
          </div>

          <div className="sentinel-nav-group">
            <p>Access Control</p>
            <NavLink to="/profile"><ShieldCheck size={16} /> My Profile</NavLink>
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
            <button
              type="button"
              className="sentinel-mobile-menu-btn"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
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

            <NavLink to="/profile" className="sentinel-user-pill" title="View & edit your owner profile">
              <span className="sentinel-user-dot">SP</span>
              <span>My Profile</span>
            </NavLink>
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
