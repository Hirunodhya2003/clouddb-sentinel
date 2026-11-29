// Owner: Member 10
import React, { useEffect, useState } from "react";
import SPApparelLogo from "../../components/branding/SPApparelLogo";
import adminService from "../../services/adminService";
import "../../styles/m10-sentinel.css";

export default function SystemSettings() {
  const [settings, setSettings] = useState(null);
  const [form, setForm] = useState({
    backup_schedule_cron: "0 2 * * *",
    backup_retention_days: 14,
    audit_retention_days: 365,
    rpo_target_minutes: 15,
    rto_target_minutes: 30,
    maintenance_mode: false,
    enforce_rbac: true,
    audit_triggers_enabled: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    adminService
      .getSystemSettings()
      .then((data) => {
        setSettings(data);
        setForm({
          backup_schedule_cron: data.backup_schedule_cron,
          backup_retention_days: data.backup_retention_days,
          audit_retention_days: data.audit_retention_days,
          rpo_target_minutes: data.rpo_target_minutes,
          rto_target_minutes: data.rto_target_minutes,
          maintenance_mode: data.maintenance_mode,
          enforce_rbac: data.enforce_rbac,
          audit_triggers_enabled: data.audit_triggers_enabled,
        });
      })
      .catch((err) => setError(err.message || "Failed to load system settings."))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const updated = await adminService.updateSystemSettings({
        ...form,
        backup_retention_days: Number(form.backup_retention_days),
        audit_retention_days: Number(form.audit_retention_days),
        rpo_target_minutes: Number(form.rpo_target_minutes),
        rto_target_minutes: Number(form.rto_target_minutes),
      });
      setSettings(updated);
      setMessage("System & Admin settings saved and recorded in immutable audit logs.");
    } catch (err) {
      setError(err.message || "Failed to update settings.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="m10-page">
      <header className="m10-hero-banner">
        <div>
          <h1>System &amp; Admin Settings</h1>
          <p>
            S.P. Apparels Ltd. — Corporate identity, backup retention, DR SLA targets &amp; RBAC controls
          </p>
        </div>
        <SPApparelLogo />
      </header>

      {loading && <div className="card">Loading configuration...</div>}
      {message && <div className="m10-alert-success" role="status">{message}</div>}
      {error && <div className="alert-error" role="alert">{error}</div>}

      {settings && (
        <>
          <section className="card">
            <h2 style={{ marginTop: 0 }}>Organization Profile</h2>
            <div className="m10-settings-grid">
              <div><strong>Organization:</strong> {settings.branding.organization_name}</div>
              <div><strong>Tagline:</strong> {settings.branding.tagline}</div>
              <div><strong>Inventory Scope:</strong> {settings.branding.domain}</div>
              <div><strong>Environment:</strong> {settings.environment} (v{settings.app_version})</div>
              <div><strong>Recovery DB:</strong> <code>{settings.recovery_test_database}</code></div>
              <div>
                <strong>Corporate Portal:</strong>{" "}
                <a href={settings.branding.website} target="_blank" rel="noreferrer">
                  {settings.branding.website}
                </a>
              </div>
            </div>
          </section>

          <form className="card" onSubmit={handleSave} style={{ display: "grid", gap: "18px" }}>
            <h2 style={{ margin: 0 }}>Admin Governance &amp; Backup Policy</h2>

            <div className="m10-settings-grid">
              <div className="field">
                <label className="field-label" htmlFor="set-cron">Backup Schedule (Cron)</label>
                <input
                  id="set-cron"
                  type="text"
                  value={form.backup_schedule_cron}
                  onChange={(e) => setForm({ ...form, backup_schedule_cron: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-bk-ret">Backup Retention (Days)</label>
                <input
                  id="set-bk-ret"
                  type="number"
                  min="1"
                  max="365"
                  value={form.backup_retention_days}
                  onChange={(e) => setForm({ ...form, backup_retention_days: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-aud-ret">Audit Retention (Days)</label>
                <input
                  id="set-aud-ret"
                  type="number"
                  min="30"
                  max="3650"
                  value={form.audit_retention_days}
                  onChange={(e) => setForm({ ...form, audit_retention_days: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-rpo">RPO Target (Minutes)</label>
                <input
                  id="set-rpo"
                  type="number"
                  min="1"
                  max="1440"
                  value={form.rpo_target_minutes}
                  onChange={(e) => setForm({ ...form, rpo_target_minutes: e.target.value })}
                />
              </div>

              <div className="field">
                <label className="field-label" htmlFor="set-rto">RTO Target (Minutes)</label>
                <input
                  id="set-rto"
                  type="number"
                  min="1"
                  max="1440"
                  value={form.rto_target_minutes}
                  onChange={(e) => setForm({ ...form, rto_target_minutes: e.target.value })}
                />
              </div>
            </div>

            <div className="m10-settings-grid">
              <label className="m10-toggle-row">
                <span>Enforce RBAC Authorization</span>
                <input
                  type="checkbox"
                  checked={form.enforce_rbac}
                  onChange={(e) => setForm({ ...form, enforce_rbac: e.target.checked })}
                />
              </label>

              <label className="m10-toggle-row">
                <span>MySQL Audit Triggers Enabled</span>
                <input
                  type="checkbox"
                  checked={form.audit_triggers_enabled}
                  onChange={(e) => setForm({ ...form, audit_triggers_enabled: e.target.checked })}
                />
              </label>

              <label className="m10-toggle-row">
                <span>Maintenance Mode</span>
                <input
                  type="checkbox"
                  checked={form.maintenance_mode}
                  onChange={(e) => setForm({ ...form, maintenance_mode: e.target.checked })}
                />
              </label>
            </div>

            <div>
              <button className="btn-primary" type="submit" disabled={saving}>
                {saving ? "Saving Settings..." : "Save Admin Settings"}
              </button>
            </div>
          </form>
        </>
      )}
    </div>
  );
}
