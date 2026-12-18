export const SALON_TIME_ZONE = "Asia/Dhaka";

export const BOOKING_HORIZON_DAYS = 180;

const DATE_STRING_RE = /^\d{4}-\d{2}-\d{2}$/;

export const isDateString = (value) =>
  typeof value === "string" && DATE_STRING_RE.test(value);

export const getDhakaTodayString = (now = new Date()) => {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: SALON_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(now);

  const part = (type) => parts.find((entry) => entry.type === type).value;
  return `${part("year")}-${part("month")}-${part("day")}`;
};

export const addDaysToDateString = (dateString, days) => {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day) + days * 86_400_000);
  const pad = (value) => String(value).padStart(2, "0");
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
};

export const getBookingDateBounds = (now = new Date()) => {
  const today = getDhakaTodayString(now);
  return {
    min: today,
    max: addDaysToDateString(today, BOOKING_HORIZON_DAYS),
  };
};

const appointmentDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

export function formatAppointmentDate(dateString) {
  if (!isDateString(dateString)) return dateString ?? "—";
  const [year, month, day] = dateString.split("-").map(Number);
  return appointmentDateFormatter.format(new Date(Date.UTC(year, month - 1, day)));
}

const requestDateFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: SALON_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
});

const requestDateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: SALON_TIME_ZONE,
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatRequestDate(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return requestDateFormatter.format(date);
}

export function formatRequestDateTime(timestamp) {
  if (!timestamp) return "—";
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return "—";
  return requestDateTimeFormatter.format(date);
}
