import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

const ADMIN_PERMISSIONS = [
  "user:read", "user:create", "user:update", "user:delete",
  "role:read", "role:update", "dashboard:read",
  "VIEW_AUDIT_LOGS", "MANAGE_SETTINGS",
  "system:view_audit_logs", "system:manage_settings",
  "system:manage_backups", "system:run_recovery",
];

function normalizeKey(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^system:/, "");
}

export function AuthProvider({ children }) {
  const [role, setRole] = useState(() => localStorage.getItem("role") || "");
  const [permissions, setPermissions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("permissions") || "null") || ADMIN_PERMISSIONS;
    } catch {
      return ADMIN_PERMISSIONS;
    }
  });

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token || token === "demo-token") return;
    api
      .get("/auth/me")
      .then((me) => {
        if (me?.role) {
          const r = String(me.role).toUpperCase();
          setRole(r);
          localStorage.setItem("role", r);
        }
        if (Array.isArray(me?.permissions) && me.permissions.length) {
          setPermissions(me.permissions);
          localStorage.setItem("permissions", JSON.stringify(me.permissions));
        }
      })
      .catch(() => {});
  }, []);

  const value = useMemo(() => ({
    role,
    setRole,
    permissions,
    setPermissions,
    can: (permission) => {
      if (!permission) return true;
      if (role === "ADMIN" || role === "SUPER_ADMIN" || role === "SUPER_ADMINISTRATOR") {
        return true;
      }
      const target = normalizeKey(permission);
      return permissions.some((p) => {
        if (String(p).toLowerCase() === String(permission).toLowerCase()) return true;
        return normalizeKey(p) === target;
      });
    },
  }), [role, permissions]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
