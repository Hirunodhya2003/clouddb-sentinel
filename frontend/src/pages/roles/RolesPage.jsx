// Owner: Member 01 / Upgraded to Production RBAC Matrix by Member 10
import { useEffect, useMemo, useState } from "react";
import { KeyRound, Lock, RotateCcw, Save, Search, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { fetchRoles, fetchPermissions, saveRolePermissions } from "../../api/rolesApi";
import api from "../../services/api";
import "../../styles/m10-sentinel.css";
import "../../styles/pages.css";

const same = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
const toMap = (roles) => Object.fromEntries(roles.map((r) => [r.id, new Set(r.permissions || [])]));

export default function RolesPage() {
  const { can, setPermissions } = useAuth();
  const [liveCanEdit, setLiveCanEdit] = useState(() => can("role:update"));

  const [roles, setRoles] = useState([]);
  const [perms, setPerms] = useState([]);
  const [draft, setDraft] = useState({});
  const [original, setOriginal] = useState({});
  const [moduleFilter, setModuleFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const [r, p, me] = await Promise.all([
          fetchRoles(),
          fetchPermissions(),
          api.get("/auth/me").catch(() => null),
        ]);
        setRoles(Array.isArray(r) ? r : []);
        setPerms(Array.isArray(p) ? p : []);
        setDraft(toMap(Array.isArray(r) ? r : []));
        setOriginal(toMap(Array.isArray(r) ? r : []));

        if (me) {
          const isAdmin = String(me.role || "").toUpperCase() === "ADMIN";
          const mePerms = Array.isArray(me.permissions) ? me.permissions : [];
          if (mePerms.length) {
            localStorage.setItem("permissions", JSON.stringify(mePerms));
            setPermissions(mePerms);
          }
          setLiveCanEdit(isAdmin || mePerms.includes("role:update") || mePerms.includes("UPDATE_ROLES"));
        }
      } catch (err) {
        setError(err.message || "Could not load roles and permissions.");
      } finally {
        setLoading(false);
      }
    })();
  }, [setPermissions]);

  const toggle = (roleId, code) => {
    setMessage("");
    setDraft((d) => {
      const s = new Set(d[roleId]);
      s.has(code) ? s.delete(code) : s.add(code);
      return { ...d, [roleId]: s };
    });
  };

  const changed = roles.filter((r) => draft[r.id] && !same(draft[r.id], original[r.id]));

  const save = async () => {
    setSaving(true);
    setError("");
    setMessage("");
    try {
      for (const r of changed) {
        await saveRolePermissions(r.id, [...draft[r.id]]);
      }
      setOriginal(Object.fromEntries(Object.entries(draft).map(([k, v]) => [k, new Set(v)])));
      setMessage(`Saved RBAC permission updates for ${changed.length} role(s).`);
    } catch (err) {
      setError(err.message || "Could not save role permissions.");
    } finally {
      setSaving(false);
    }
  };

  const resetDraft = () => {
    setDraft(Object.fromEntries(Object.entries(original).map(([k, v]) => [k, new Set(v)])));
    setMessage("");
    setError("");
  };

  const allModules = useMemo(
    () => [...new Set(perms.map((p) => String(p.code || "system:view").split(":")[0]))],
    [perms]
  );

  const visiblePerms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return perms.filter((p) => {
      const mod = String(p.code || "").split(":")[0];
      if (moduleFilter !== "ALL" && mod !== moduleFilter) return false;
      if (!q) return true;
      return (
        String(p.code || "").toLowerCase().includes(q) ||
        String(p.description || "").toLowerCase().includes(q)
      );
    });
  }, [perms, moduleFilter, search]);

  const visibleModules = useMemo(
    () => [...new Set(visiblePerms.map((p) => String(p.code || "system:view").split(":")[0]))],
    [visiblePerms]
  );

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div>
          <h1>Roles &amp; Permissions Matrix</h1>
          <p>
            S.P. Apparels Ltd. — Granular RBAC access control across inventory, procurement, buyers &amp; database operations
          </p>
        </div>
        {liveCanEdit && (
          <div className="m10-actions">
            <button
              className="btn-secondary"
              type="button"
              onClick={resetDraft}
              disabled={saving || changed.length === 0}
            >
              <RotateCcw size={14} /> Reset
            </button>
            <button
              className="btn-primary"
              type="button"
              onClick={save}
              disabled={saving || changed.length === 0}
            >
              <Save size={15} />
              {saving ? "Saving…" : changed.length ? `Save Changes (${changed.length})` : "All Saved"}
            </button>
          </div>
        )}
      </header>

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><ShieldCheck size={13} /> Configured Roles</span>
          <span className="m10-kpi-value">{roles.length}</span>
          <span className="m10-kpi-sub">ADMIN role is locked for safety</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><KeyRound size={13} /> Granular Permissions</span>
          <span className="m10-kpi-value">{perms.length}</span>
          <span className="m10-kpi-sub">Across {allModules.length} functional modules</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label">Access Mode</span>
          <div>
            <span className={`m10-badge ${liveCanEdit ? "m10-badge-success" : "m10-badge-warn"}`}>
              {liveCanEdit ? "Admin Edit Enabled" : "Read-Only View"}
            </span>
          </div>
          <span className="m10-kpi-sub">
            {changed.length > 0 ? `${changed.length} role(s) have unsaved changes` : "Synchronized with database"}
          </span>
        </div>
      </section>

      <div className="card m10-filter-bar">
        <div className="field" style={{ gridColumn: "span 2" }}>
          <label className="field-label" htmlFor="perm-search">
            <Search size={13} style={{ verticalAlign: "-2px", marginRight: 5 }} />
            Filter Permissions
          </label>
          <input
            id="perm-search"
            type="search"
            placeholder="Search permission code or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="m10-actions">
          {["ALL", ...allModules].map((mod) => (
            <button
              key={mod}
              type="button"
              className={moduleFilter === mod ? "btn-primary" : "btn-secondary"}
              onClick={() => setModuleFilter(mod)}
              style={{ textTransform: "capitalize" }}
            >
              {mod === "ALL" ? "All Modules" : mod}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert-error" role="alert">{error}</div>}
      {message && <div className="m10-alert-success" role="status">{message}</div>}

      <section className="card">
        {loading ? (
          <p className="card-sub">Loading RBAC matrix...</p>
        ) : (
          <div className="matrix-wrap">
            <table className="matrix">
              <thead>
                <tr>
                  <th>Permission &amp; Capability</th>
                  {roles.map((r) => {
                    const isLocked = String(r.name || "").toUpperCase() === "ADMIN";
                    return (
                      <th key={r.id}>
                        <div style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
                          {isLocked && <Lock size={12} />}
                          <span>{r.name}</span>
                        </div>
                        <div style={{ fontSize: "10.5px", fontWeight: 500, color: "#64748b", marginTop: 2 }}>
                          {draft[r.id]?.size || 0} / {perms.length}
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleModules.map((m) => (
                  <MatrixModule
                    key={m}
                    module={m}
                    perms={visiblePerms.filter((p) => String(p.code || "").startsWith(`${m}:`))}
                    roles={roles}
                    draft={draft}
                    canEdit={liveCanEdit}
                    toggle={toggle}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

function MatrixModule({ module, perms, roles, draft, canEdit, toggle }) {
  return (
    <>
      <tr className="module-row">
        <td colSpan={roles.length + 1}>{module} permissions</td>
      </tr>
      {perms.map((p) => (
        <tr key={p.code}>
          <td>
            <div><strong><code>{p.code}</code></strong></div>
            {p.description && (
              <div className="card-sub" style={{ fontSize: "12px" }}>{p.description}</div>
            )}
          </td>
          {roles.map((r) => {
            const isLocked = String(r.name || "").toUpperCase() === "ADMIN";
            return (
              <td key={r.id}>
                <input
                  type="checkbox"
                  checked={draft[r.id]?.has(p.code) ?? false}
                  disabled={!canEdit || isLocked}
                  onChange={() => toggle(r.id, p.code)}
                  aria-label={`${r.name} ${p.code}`}
                />
              </td>
            );
          })}
        </tr>
      ))}
    </>
  );
}
