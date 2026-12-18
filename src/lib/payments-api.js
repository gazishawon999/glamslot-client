import { apiFetch } from "./api";

export async function createCheckoutSession(appointmentId) {
  const payload = await apiFetch("/payments/create-checkout-session", {
    method: "POST",
    body: { appointmentId },
  });
  return payload.data;
}

export async function getCheckoutSession(sessionId) {
  const payload = await apiFetch(`/payments/checkout-session/${encodeURIComponent(sessionId)}`);
  return payload.data;
}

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

export async function listAdminTransactions({ search = "", page = 1, limit = 10 } = {}) {
  const payload = await apiFetch(
    withQuery("/admin/transactions", { search, page, limit }),
  );
  return payload.data;
}
