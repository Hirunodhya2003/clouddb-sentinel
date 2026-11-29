// Owner: Member 10
// System Settings & Database Admin API Service for S.P. Apparel CloudDB Sentinel
import api from "./api";

const adminService = {
  getSystemSettings: () => api.get("/system/settings"),
  updateSystemSettings: (payload) => api.put("/system/settings", payload),
  getDatabaseOverview: () => api.get("/system/database-overview"),
};

export default adminService;
