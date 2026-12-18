const APPOINTMENT_STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-green-100 text-green-800",
  cancelled: "bg-red-100 text-red-800",
};

const APPOINTMENT_STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

const PAYMENT_STATUS_STYLES = {
  unpaid: "bg-slate-200 text-slate-700",
  paid: "bg-blue-100 text-blue-800",
};

const PAYMENT_STATUS_LABELS = {
  unpaid: "Unpaid",
  paid: "Paid",
};

function humanize(value) {
  if (typeof value !== "string" || value.length === 0) return "Unknown";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function AppointmentStatusBadge({ status }) {
  const styles = APPOINTMENT_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600";
  const label = APPOINTMENT_STATUS_LABELS[status] ?? humanize(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${styles}`}
    >
      {label}
    </span>
  );
}

export function PaymentStatusBadge({ status }) {
  const styles = PAYMENT_STATUS_STYLES[status] ?? "bg-slate-100 text-slate-600";
  const label = PAYMENT_STATUS_LABELS[status] ?? humanize(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${styles}`}
    >
      {label}
    </span>
  );
}
