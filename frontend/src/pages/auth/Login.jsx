import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SPApparelLogo from "../../components/branding/SPApparelLogo";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";
import "../../styles/sentinel-login.css";

export default function Login() {
  const navigate = useNavigate();
  const { setPermissions } = useAuth();
  const [email, setEmail] = useState("admin@s-p-apparels.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Enter your email and password.");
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
    <main className="sentinel-login">
      <section className="sentinel-login-brand" aria-labelledby="login-brand">
        <SPApparelLogo />

        <div className="sentinel-login-brand-copy">
          <p>S.P. Apparels Ltd. · Dressing the Future</p>
          <h1 id="login-brand">CloudDB Sentinel</h1>
          <p>Fabric &amp; Accessories Inventory &amp; Database Administration</p>
        </div>
      </section>

      <div className="sentinel-login-body">
        <form
          className="sentinel-login-form"
          onSubmit={submit}
          aria-labelledby="login-title"
        >
          <header>
            <h2 id="login-title">Sign in</h2>
            <p>Use your S.P. Apparel workspace email and password.</p>
          </header>

          {error && (
            <p className="sentinel-login-error" role="alert">
              {error}
            </p>
          )}

          <label>
            <span>Email address</span>
            <input
              type="email"
              name="email"
              autoComplete="username"
              placeholder="admin@s-p-apparels.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>

          <label>
            <span>Password</span>
            <input
              type="password"
              name="password"
              autoComplete="current-password"
              placeholder="Enter password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>

          <button type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </button>

          <Link className="sentinel-signup-button" to="/signup">
            Sign up
          </Link>
        </form>
      </div>
    </main>
  );
}
