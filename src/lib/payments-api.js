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
