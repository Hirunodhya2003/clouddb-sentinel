import { createContext, useContext, useMemo, useState } from "react";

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
  const [permissions, setPermissions] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("permissions") || "null") || ADMIN_PERMISSIONS;
    } catch {
      return ADMIN_PERMISSIONS;
    }
  });

  const value = useMemo(() => ({
    permissions,
    setPermissions,
    can: (permission) => {
      if (!permission) return true;
      const target = normalizeKey(permission);
      return permissions.some((p) => {
        if (String(p).toLowerCase() === String(permission).toLowerCase()) return true;
        return normalizeKey(p) === target;
      });
    },
  }), [permissions]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
