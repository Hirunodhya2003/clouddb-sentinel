<!-- Owner: Member 10 -->
# S.P. Apparel Production Go-Live Sign-Off Checklist

- [ ] `bash scripts/verify_env.sh` passes with zero placeholder secrets.
- [ ] All backend pytest suites pass (`backend-ci.yml` green).
- [ ] All frontend Vitest suites & production Vite build pass (`frontend-ci.yml` green).
- [ ] MySQL 8.0 schema, audit triggers, and backup/restore smoke test pass (`database-ci.yml` green).
- [ ] Jenkins declarative pipeline (`Jenkinsfile`) completes Docker image build and health check.
- [ ] S.P. Apparels Ltd. branding, logos, and corporate navy/blue theme verified in browser.
- [ ] First `PRE_DEPLOYMENT` backup created and `VERIFIED` via isolated recovery test.
