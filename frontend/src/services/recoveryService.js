// Owner: Member 10
// Recovery Validation Test API Service for S.P. Apparel CloudDB Sentinel
import api from "./api";

const recoveryService = {
  listRecoveryTests: (params = {}) => api.get("/recovery-tests", params),
  getRecoveryTestById: (id) => api.get(`/recovery-tests/${id}`),
  runRecoveryTest: (payload) => api.post("/recovery-tests", payload),
};

export default recoveryService;
