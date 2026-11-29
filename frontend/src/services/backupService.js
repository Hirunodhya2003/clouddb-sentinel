// Owner: Member 10
// Backup Management API Service for S.P. Apparel CloudDB Sentinel
import api from "./api";

const backupService = {
  listBackups: (params = {}) => api.get("/backups", params),
  getBackupById: (id) => api.get(`/backups/${id}`),
  createBackup: (payload) => api.post("/backups", payload),
  runRestoreTest: (backupId, testDatabaseName = "clouddb_sentinel_recovery_test") =>
    api.post(
      `/backups/${backupId}/restore-test?test_database_name=${encodeURIComponent(testDatabaseName)}`,
      {}
    ),
};

export default backupService;
