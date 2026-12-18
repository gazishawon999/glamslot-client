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

export async function getAppointmentSlots(serviceId, date) {
  const payload = await apiFetch(
    withQuery("/appointments/slots", { serviceId, date }),
  );
  return payload.data;
}

export async function createAppointment({ serviceId, appointmentDate, timeSlot, message }) {
  const payload = await apiFetch("/appointments", {
    method: "POST",
    body: {
      serviceId,
      appointmentDate,
      timeSlot,
      ...(message ? { message } : {}),
    },
  });
  return payload.data?.appointment ?? null;
}

export async function listMyAppointments({ status = "", page = 1, limit = 10 } = {}) {
  const payload = await apiFetch(
    withQuery("/appointments/my", { status, page, limit }),
  );
  return payload.data;
}

export async function getMyAppointment(id) {
  const payload = await apiFetch(`/appointments/my/${encodeURIComponent(id)}`);
  return payload.data?.appointment ?? null;
}

export async function cancelMyAppointment(id) {
  const payload = await apiFetch(`/appointments/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  return payload.data?.appointment ?? null;
}

export async function listAdminAppointments({
  status = "",
  date = "",
  search = "",
  sort = "newest",
  page = 1,
  limit = 10,
} = {}) {
  const payload = await apiFetch(
    withQuery("/admin/appointments", { status, date, search, sort, page, limit }),
  );
  return payload.data;
}

export async function getAdminAppointment(id) {
  const payload = await apiFetch(`/admin/appointments/${encodeURIComponent(id)}`);
  return payload.data?.appointment ?? null;
}

export async function confirmAppointment(id) {
  const payload = await apiFetch(`/admin/appointments/${encodeURIComponent(id)}/confirm`, {
    method: "PATCH",
  });
  return payload.data?.appointment ?? null;
}

export async function cancelAdminAppointment(id) {
  const payload = await apiFetch(`/admin/appointments/${encodeURIComponent(id)}/cancel`, {
    method: "PATCH",
  });
  return payload.data?.appointment ?? null;
}
