import { apiFetch } from "./api";

export async function getCustomerStats() {
  const payload = await apiFetch("/dashboard/customer/stats");
  return payload.data;
}

export async function getAdminStats() {
  const payload = await apiFetch("/admin/dashboard/stats");
  return payload.data;
}
