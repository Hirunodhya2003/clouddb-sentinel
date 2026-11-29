// Owner: Member 02 / Branded for S.P. Apparels Ltd. by Member 10
import { Outlet } from "react-router-dom";
import SPApparelLogo from "../components/branding/SPApparelLogo";

export default function AuthLayout() {
  return (
    <div className="auth-shell">
      <section className="auth-hero">
        <SPApparelLogo />
        <h1>Dressing the future with smarter fabric &amp; accessories inventory.</h1>
        <p>
          S.P. Apparels Ltd. — Unified platform for fabric rolls, trims, accessories procurement,
          sales dispatch, immutable auditing, and disaster-resilient MySQL operations.
        </p>
      </section>
      <section className="auth-panel">
        <Outlet />
      </section>
    </div>
  );
}
