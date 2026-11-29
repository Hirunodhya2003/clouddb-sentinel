// Owner: Member 01 / Upgraded to Official S.P. Apparels Ltd. Animated Enterprise Portal by Member 10
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import SPApparelLogo from "../../components/branding/SPApparelLogo";
import VoiceShowcaseBanner from "../../components/branding/VoiceShowcaseBanner";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/sentinel-login.css";

export default function Login() {
  const navigate = useNavigate();
  const { setPermissions } = useAuth();
  const [email, setEmail] = useState("admin@s-p-apparels.com");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your S.P. Apparel email and password.");
      return;
    }

    setLoading(true);
    try {
      const data = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const perms = Array.isArray(data?.permissions) ? data.permissions : [];
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("permissions", JSON.stringify(perms));
      setPermissions(perms);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="sp-login-page">
      <section className="sp-login-hero" aria-labelledby="login-brand">
        <div className="sp-login-hero-bg" aria-hidden="true" />

        <div className="sp-login-logo-curve">
          <SPApparelLogo light={false} size={46} />
        </div>

        <div className="sp-login-hero-center">
          <p className="sp-login-script-tagline">Dressing The Future</p>
          <h1 id="login-brand">
            Fabric &amp; Accessories Inventory Intelligence
          </h1>
          <VoiceShowcaseBanner />
        </div>

        <svg
          className="sp-login-hero-wave"
          viewBox="0 0 1440 120"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0,64 C240,120 480,0 720,64 C960,128 1200,20 1440,72 L1440,120 L0,120 Z"
            fill="#2962BA"
            fillOpacity="0.65"
          />
        </svg>
      </section>

      <section className="sp-login-panel">
        <form
          className="sp-login-card"
          onSubmit={submit}
          aria-labelledby="login-title"
        >
          <div className="sp-login-card-header">
            <span className="m10-badge m10-badge-info" style={{ marginBottom: 10 }}>
              <ShieldCheck size={12} style={{ marginRight: 5 }} /> CloudDB Sentinel · RBAC Protected
            </span>
            <h2 id="login-title">Sign in to Workspace</h2>
            <p>Access S.P. Apparels Ltd. inventory, suppliers, buyers &amp; database operations.</p>
          </div>

          {error && (
            <div className="alert-error" role="alert">
              {error}
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="login-email">Corporate Email</label>
            <div className="sp-input-wrap">
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="username"
                placeholder="admin@s-p-apparels.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </div>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="login-password">Password</label>
            <div className="sp-input-wrap">
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                name="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="sp-eye-btn"
                onClick={() => setShowPassword((s) => !s)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button className="sp-login-submit" type="submit" disabled={loading}>
            <Lock size={15} style={{ marginRight: 7, verticalAlign: "-2px" }} />
            {loading ? "Authenticating..." : "Sign in to S.P. Apparel"}
          </button>

          <div className="sp-login-footer">
            <span>Need a workspace account?</span>
            <Link to="/signup">Request Access →</Link>
          </div>
        </form>
      </section>
    </main>
  );
}
