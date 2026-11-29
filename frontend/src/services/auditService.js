// Owner: Member 10
// Audit Logs API Service for S.P. Apparel CloudDB Sentinel
import api from "./api";

const auditService = {
  getAuditLogs: (params = {}) => api.get("/audit-logs", params),
  getAuditLogById: (id) => api.get(`/audit-logs/${id}`),
  getAuditSummary: () => api.get("/audit-logs/summary"),
};

export default auditService;
