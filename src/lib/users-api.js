import { apiFetch } from "./api";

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

export async function listAdminUsers({ search = "", role = "", isBlocked = "", page = 1, limit = 10 } = {}) {
  const payload = await apiFetch(
    withQuery("/admin/users", { search, role, isBlocked, page, limit }),
  );
  return payload.data;
}

export async function setUserBlockedStatus(userId, isBlocked) {
  const payload = await apiFetch(`/admin/users/${encodeURIComponent(userId)}/block-status`, {
    method: "PATCH",
    body: { isBlocked },
  });
  return payload.data?.user ?? null;
}
