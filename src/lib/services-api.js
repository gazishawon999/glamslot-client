import { apiFetch, apiUpload } from "./api";

function withQuery(path, params) {
  const url = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null && value !== "") {
      url.set(key, String(value));
    }
  }
  const query = url.toString();
  return query ? `${path}?${query}` : path;
}

const priceFormatter = new Intl.NumberFormat("en-BD", {
  style: "currency",
  currency: "BDT",
  maximumFractionDigits: 0,
});

export function formatPrice(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return priceFormatter.format(amount);
}

export function formatDuration(durationMinutes) {
  const minutes = Number(durationMinutes);
  if (!Number.isFinite(minutes) || minutes <= 0) return "—";
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder > 0 ? `${hours}h ${remainder}m` : `${hours}h`;
}

export async function listServices({ search = "", category = "", sort = "newest", page = 1, limit = 12 } = {}) {
  const payload = await apiFetch(
    withQuery("/services", { search, category, sort, page, limit }),
    { auth: false },
  );
  return payload.data;
}

export async function getServiceCategories() {
  const payload = await apiFetch("/services/categories", { auth: false });
  return payload.data?.categories ?? [];
}

export async function getFeaturedServices() {
  const payload = await apiFetch("/services/featured", { auth: false });
  return payload.data?.services ?? [];
}

export async function getService(id) {
  const payload = await apiFetch(`/services/${encodeURIComponent(id)}`);
  return payload.data?.service ?? null;
}

export async function listAdminServices({ search = "", category = "", status = "", sort = "newest", page = 1, limit = 12 } = {}) {
  const payload = await apiFetch(
    withQuery("/admin/services", { search, category, status, sort, page, limit }),
  );
  return payload.data;
}

export async function createService(payload) {
  const response = await apiFetch("/admin/services", { method: "POST", body: payload });
  return response.data?.service ?? null;
}

export async function updateService(id, payload) {
  const response = await apiFetch(`/admin/services/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: payload,
  });
  return response.data?.service ?? null;
}

export async function updateServiceStatus(id, status) {
  const response = await apiFetch(`/admin/services/${encodeURIComponent(id)}/status`, {
    method: "PATCH",
    body: { status },
  });
  return response.data?.service ?? null;
}

export async function deleteService(id) {
  const response = await apiFetch(`/admin/services/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  return response.data ?? null;
}

export async function uploadServiceImage(file) {
  const formData = new FormData();
  formData.append("image", file);
  const response = await apiUpload("/uploads/image", formData);
  return response.data?.imageUrl ?? null;
}
