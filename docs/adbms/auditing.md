<!-- Owner: Member 10 -->
# ADBMS Auditing Architecture — S.P. Apparels Ltd. (CloudDB Sentinel)

## 1. Overview
CloudDB Sentinel implements **database-level and application-level immutable auditing** to guarantee full accountability over S.P. Apparel's fabric rolls, trims, accessories inventory, purchases, sales, and user roles.

## 2. Schema Design (`audit_logs`)
Defined in `database/modules/auditing/01_create_audit_logs_table.sql`:
- `audit_id` (`BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY`)
- `table_name`, `record_id`, `action_type` (`INSERT`, `UPDATE`, `DELETE`, `LOGIN`, `LOGOUT`, `BACKUP`, `RESTORE`, `CONFIG_CHANGE`)
- `old_values` & `new_values` (`JSON` before/after snapshots)
- `changed_by` (FK to `users.user_id`), `db_user`, `ip_address`, `user_agent`, `summary`, `created_at`

## 3. Immutability Enforcement
`database/modules/auditing/04_audit_constraints.sql` installs two `BEFORE` triggers:
- `trg_audit_logs_prevent_update` — raises `SQLSTATE '45000'` on any `UPDATE` attempt.
- `trg_audit_logs_prevent_delete` — raises `SQLSTATE '45000'` on any `DELETE` attempt.

This ensures the audit log is strictly **append-only** and tamper-evident.

## 4. Automated DML Audit Triggers
Implemented across `database/adbms/auditing/01_audit_insert_triggers.sql`, `02_audit_update_triggers.sql`, and `03_audit_delete_triggers.sql`:
- **Tables audited**: `products`, `inventory`, `sales`, `purchases`, `users` (sensitive `password_hash` is deliberately excluded).
- **Verification**: Run `database/adbms/auditing/04_audit_testing.sql` to verify the full INSERT → UPDATE → DELETE trigger chain.

## 5. API & UI Integration
- `GET /api/v1/audit-logs` (paginated, filterable by table, action, user, record ID, date range, search)
- `GET /api/v1/audit-logs/summary`
- `GET /api/v1/audit-logs/{id}` (full JSON before/after inspection)
- Protected by JWT Bearer + `VIEW_AUDIT_LOGS` RBAC permission.
