const APPOINTMENT_STATUS_STYLES = {
  pending: "bg-accent/10 text-accent-deep",
  confirmed: "bg-success/10 text-[#4f6046]",
  cancelled: "bg-line-faint text-muted",
};

const APPOINTMENT_STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

const PAYMENT_STATUS_STYLES = {
  unpaid: "bg-line-faint text-muted",
  paid: "bg-success/10 text-[#4f6046]",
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
  const styles = APPOINTMENT_STATUS_STYLES[status] ?? "bg-line-faint text-muted";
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
  const styles = PAYMENT_STATUS_STYLES[status] ?? "bg-line-faint text-muted";
  const label = PAYMENT_STATUS_LABELS[status] ?? humanize(status);
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${styles}`}
    >
      {label}
    </span>
  );
}
