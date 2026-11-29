// Owner: Member 10 — Authenticated Owner Profile & Security Settings Page
import React, { useEffect, useState } from "react";
import { Award, KeyRound, Mail, ShieldCheck, UserCheck } from "lucide-react";
import api from "../../services/api";
import auditService from "../../services/auditService";
import "../../styles/m10-sentinel.css";

export default function MyProfile() {
  const [profile, setProfile] = useState(null);
  const [recentLogs, setRecentLogs] = useState([]);
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "" });
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/auth/me"),
      auditService.getAuditLogs({ page: 1, page_size: 5 }).catch(() => ({ items: [] })),
    ])
      .then(([me, logs]) => {
        setProfile(me);
        setForm({
          first_name: me.first_name || "",
          last_name: me.last_name || "",
          email: me.email || "",
        });
        setRecentLogs(logs?.items || []);
      })
      .catch((err) => setError(err.message || "Failed to load profile."))
      .finally(() => setLoading(false));
  }, []);

  async function handleProfileSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = await api.put("/auth/me", form);
      setProfile(updated);
      setMessage("Owner profile updated successfully.");
    } catch (err) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordSave(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    if (pwForm.new_password.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setError("New password and confirmation do not match.");
      return;
    }
    setSaving(true);
    try {
      await api.put("/auth/me", {
        current_password: pwForm.current_password,
        new_password: pwForm.new_password,
      });
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
      setMessage("Password updated and encrypted with Argon2id.");
    } catch (err) {
      setError(err.message || "Password change failed.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div className="card">Loading owner profile...</div>;

  const initials = `${profile?.first_name?.[0] || "S"}${profile?.last_name?.[0] || "P"}`.toUpperCase();

  return (
    <div className="m10-page sp-animate-in">
      <header className="m10-hero-banner">
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div className="sp-profile-avatar-lg" aria-hidden="true">{initials}</div>
          <div>
            <h1>
              {profile?.first_name} {profile?.last_name}
            </h1>
            <p>
              {profile?.role} · {profile?.employee_code} · {profile?.organization || "S.P. Apparels Ltd."}
            </p>
          </div>
        </div>
        <span className="m10-badge m10-badge-success">
          <UserCheck size={13} style={{ marginRight: 5 }} /> Active Verified Session
        </span>
      </header>

      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      <section className="m10-kpi-grid">
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Award size={13} /> Employee Code</span>
          <span className="m10-kpi-value" style={{ fontSize: "20px" }}>{profile?.employee_code}</span>
          <span className="m10-kpi-sub">Username: @{profile?.username}</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><Mail size={13} /> Corporate Email</span>
          <span className="m10-kpi-value" style={{ fontSize: "16px" }}>{profile?.email}</span>
          <span className="m10-kpi-sub">S.P. Apparels Ltd. Directory</span>
        </div>
        <div className="m10-kpi-card">
          <span className="m10-kpi-label"><ShieldCheck size={13} /> Granted Permissions</span>
          <span className="m10-kpi-value">{profile?.permissions?.length || 0}</span>
          <span className="m10-kpi-sub">Role: {profile?.role}</span>
        </div>
      </section>

      <div className="m10-json-grid">
        <form className="card" onSubmit={handleProfileSave} style={{ display: "grid", gap: "14px" }}>
          <h2 style={{ margin: 0 }}>Owner Details</h2>
          <div className="field">
            <label className="field-label" htmlFor="prof-first">First Name</label>
            <input
              id="prof-first"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="prof-last">Last Name</label>
            <input
              id="prof-last"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="prof-email">Email Address</label>
            <input
              id="prof-email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </div>
          <div>
            <button className="btn-primary" type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Profile Changes"}
            </button>
          </div>
        </form>

        <form className="card" onSubmit={handlePasswordSave} style={{ display: "grid", gap: "14px" }}>
          <h2 style={{ margin: 0, display: "flex", alignItems: "center", gap: "8px" }}>
            <KeyRound size={18} color="#2962ba" /> Security &amp; Password
          </h2>
          <div className="field">
            <label className="field-label" htmlFor="pw-cur">Current Password</label>
            <input
              id="pw-cur"
              type="password"
              value={pwForm.current_password}
              onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="pw-new">New Password (min 8 chars)</label>
            <input
              id="pw-new"
              type="password"
              value={pwForm.new_password}
              onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
              required
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="pw-conf">Confirm New Password</label>
            <input
              id="pw-conf"
              type="password"
              value={pwForm.confirm_password}
              onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
              required
            />
          </div>
          <div>
            <button className="btn-secondary" type="submit" disabled={saving}>
              Update Password
            </button>
          </div>
        </form>
      </div>

      <section className="card">
        <h2 style={{ marginTop: 0 }}>Active RBAC Permissions</h2>
        <div className="m10-actions">
          {(profile?.permissions || []).map((perm) => (
            <span key={perm} className="m10-badge m10-badge-info">{perm}</span>
          ))}
        </div>
      </section>

      {recentLogs.length > 0 && (
        <section className="card">
          <h2 style={{ marginTop: 0 }}>Recent Workspace Audit Trail</h2>
          <div className="m10-table-wrap">
            <table className="m10-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>Table</th>
                  <th>Summary</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {recentLogs.map((log) => (
                  <tr key={log.audit_id}>
                    <td><span className="m10-badge m10-badge-info">{log.action_type}</span></td>
                    <td><code>{log.table_name}</code></td>
                    <td>{log.summary}</td>
                    <td>{new Date(log.created_at).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
