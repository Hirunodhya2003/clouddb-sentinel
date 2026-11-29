// Owner: Member 01 / Production integration by Member 10
import api from "../services/api";

export async function fetchRoles() {
  return api.get("/roles");
}

export async function fetchPermissions() {
  return api.get("/permissions");
}

export async function saveRolePermissions(roleId, codes) {
  return api.put(`/roles/${roleId}/permissions`, { permissions: codes });
}
