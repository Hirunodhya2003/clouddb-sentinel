<!-- Owner: Member 10 -->
# Security Hardening Checklist — S.P. Apparel Production Release

1. **Authentication & RBAC**:
   - All administrative, auditing, backup, and recovery endpoints enforce JWT Bearer tokens (`HS256`) and granular permission checks (`VIEW_AUDIT_LOGS`, `MANAGE_SETTINGS`).
   - Passwords hashed exclusively with Argon2id (`argon2-cffi`).
2. **Audit Immutability**:
   - `BEFORE UPDATE` and `BEFORE DELETE` triggers block any modification or deletion of `audit_logs`.
   - Sensitive `password_hash` values are excluded from `users` audit triggers.
3. **Container & HTTP Hardening**:
   - Backend runs as non-root `sentinel` user in `backend/Dockerfile`.
   - FastAPI & Nginx both emit `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy`.
4. **Pre-Flight Secret Validation**:
   - Run `bash scripts/verify_env.sh` before every production deployment to reject placeholder credentials.
