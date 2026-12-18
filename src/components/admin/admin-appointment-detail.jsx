"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Spinner } from "@/components/auth/fields";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/appointments/status-badges";
import { notify } from "@/lib/toast";
import { ApiError } from "@/lib/api";
import {
  cancelAdminAppointment,
  confirmAppointment,
  getAdminAppointment,
} from "@/lib/appointments-api";
import { formatDuration, formatPrice } from "@/lib/services-api";
import {
  formatAppointmentDate,
  formatRequestDate,
  formatRequestDateTime,
} from "@/lib/appointment-dates";

export default function AdminAppointmentDetail({ id }) {
  const [state, setState] = useState({ status: "loading", appointment: null, error: null });
  const [retryKey, setRetryKey] = useState(0);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const appointment = await getAdminAppointment(id);
        if (!cancelled) setState({ status: "success", appointment, error: null });
      } catch (error) {
        if (!cancelled) setState({ status: "error", appointment: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, retryKey]);

  const backLink = (
    <Link
      href="/dashboard/admin/appointments"
      className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-5-5 5 5 5" />
      </svg>
      Back to appointments
    </Link>
  );

  if (state.status === "loading") {
    return (
      <section className="bg-paper" aria-busy="true">
        <Container className="py-14 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="aspect-[4/3] animate-pulse rounded-[2rem] bg-sand-panel lg:aspect-auto lg:min-h-[420px]" />
            <div className="space-y-5">
              <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
              <div className="h-12 w-3/4 animate-pulse rounded-full bg-line" />
              <div className="h-5 w-48 animate-pulse rounded-full bg-line-faint" />
              <div className="space-y-3 pt-4">
                <div className="h-4 w-full animate-pulse rounded-full bg-line-faint" />
                <div className="h-4 w-full animate-pulse rounded-full bg-line-faint" />
                <div className="h-4 w-2/3 animate-pulse rounded-full bg-line-faint" />
              </div>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  if (state.status === "error") {
    const isNotFound = state.error instanceof ApiError && state.error.status === 404;
    return (
      <section className="bg-paper">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Appointment details</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              {isNotFound ? "Appointment not found." : "Appointment could not be loaded."}
            </h1>
            <p className="mt-5 text-base leading-8 text-muted">
              {isNotFound
                ? "This appointment may have been removed, or the link is no longer valid."
                : state.error?.message || "Something went wrong while loading this appointment. Please try again."}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {isNotFound ? null : (
                <Button type="button" variant="secondary" onClick={() => setRetryKey((k) => k + 1)}>
                  Try again
                </Button>
              )}
              <Link
                href="/dashboard/admin/appointments"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink-soft px-6 py-3 text-sm font-medium tracking-[0.01em] text-paper transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                Back to appointments
              </Link>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const appointment = state.appointment;
  const isPending = appointment.appointmentStatus === "pending";
  const isConfirmed = appointment.appointmentStatus === "confirmed";
  const isCancelled = appointment.appointmentStatus === "cancelled";
  const busy = confirming || cancelling;

  const handleConflict = (error, fallback) => {
    if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
      notify.error(error.message || fallback);
      setRetryKey((k) => k + 1);
    } else {
      notify.error(error?.message || fallback);
    }
  };

  const handleConfirm = async () => {
    if (busy) return;
    setConfirming(true);
    try {
      const updated = await confirmAppointment(appointment.id);
      if (updated) setState({ status: "success", appointment: updated, error: null });
      notify.success("Appointment confirmed.");
    } catch (error) {
      handleConflict(error, "Confirmation failed. Please try again.");
    } finally {
      setConfirming(false);
    }
  };

  const handleCancel = async () => {
    if (busy) return;
    setCancelling(true);
    try {
      const updated = await cancelAdminAppointment(appointment.id);
      if (updated) setState({ status: "success", appointment: updated, error: null });
      notify.success("Appointment cancelled.");
    } catch (error) {
      handleConflict(error, "Cancellation failed. Please try again.");
    } finally {
      setCancelling(false);
      setConfirmOpen(false);
    }
  };

  return (
    <section className="bg-paper" aria-labelledby="admin-appointment-detail-title">
      <Container className="py-12 sm:py-20">
        {backLink}

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-sand shadow-warm lg:aspect-auto lg:min-h-[480px]">
            {appointment.serviceImageUrl ? (
              <Image
                src={appointment.serviceImageUrl}
                alt={appointment.serviceName}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <span aria-hidden="true" className="flex h-full items-center justify-center font-display text-6xl text-accent">
                {(appointment.serviceName || "G").charAt(0)}
              </span>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
              {appointment.serviceCategory}
            </p>
            <h1
              id="admin-appointment-detail-title"
              className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl"
            >
              {appointment.serviceName}
            </h1>

            <div className="mt-5 flex flex-wrap gap-2">
              <AppointmentStatusBadge status={appointment.appointmentStatus} />
              <PaymentStatusBadge status={appointment.paymentStatus} />
            </div>

            <div className="mt-8 rounded-2xl border border-line bg-cream p-5">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-ink-soft">Customer</h2>
              <p className="mt-3 truncate text-base font-medium text-ink">{appointment.customerName}</p>
              <p className="mt-1 truncate text-sm text-muted">{appointment.customerEmail}</p>
            </div>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-line py-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Price</dt>
                <dd className="mt-2 text-xl font-semibold tabular-nums text-ink">
                  {formatPrice(appointment.servicePrice)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Duration</dt>
                <dd className="mt-2 text-xl font-semibold tabular-nums text-ink">
                  {formatDuration(appointment.serviceDurationMinutes)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Date</dt>
                <dd className="mt-2 text-base font-medium text-ink">
                  {formatAppointmentDate(appointment.appointmentDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Time slot</dt>
                <dd className="mt-2 text-base font-medium tabular-nums text-ink">{appointment.timeSlot}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Requested</dt>
                <dd className="mt-2 text-base text-ink">{formatRequestDate(appointment.createdAt)}</dd>
              </div>
              {appointment.confirmedAt ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Confirmed</dt>
                  <dd className="mt-2 text-base text-ink">{formatRequestDateTime(appointment.confirmedAt)}</dd>
                </div>
              ) : null}
              {appointment.cancelledAt ? (
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Cancelled</dt>
                  <dd className="mt-2 text-base text-ink">
                    {formatRequestDateTime(appointment.cancelledAt)}
                    {appointment.cancelledBy ? ` · by ${appointment.cancelledBy}` : ""}
                  </dd>
                </div>
              ) : null}
            </dl>

            {appointment.message ? (
              <div className="mt-8 space-y-3">
                <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-ink-soft">Customer message</h2>
                <p className="whitespace-pre-line text-base leading-8 text-muted">{appointment.message}</p>
              </div>
            ) : null}

            {isPending ? (
              <div className="mt-10 rounded-[1.5rem] border border-line bg-cream p-7">
                <h2 className="font-display text-2xl text-ink">Awaiting your confirmation</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  Confirm this request to reserve the slot for the customer, or cancel it if the salon
                  cannot take the booking.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button type="button" onClick={handleConfirm} disabled={busy}>
                    {confirming ? (
                      <>
                        <Spinner /> Confirming…
                      </>
                    ) : (
                      "Confirm appointment"
                    )}
                  </Button>
                  <Button type="button" variant="danger" onClick={() => setConfirmOpen(true)} disabled={busy}>
                    Cancel appointment
                  </Button>
                </div>
              </div>
            ) : null}

            {isConfirmed ? (
              <div className="mt-10 rounded-[1.5rem] border border-success/25 bg-success/5 p-7">
                <h2 className="font-display text-2xl text-ink">This appointment is confirmed.</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  Payment is recorded as {appointment.paymentStatus}. Online payment arrives in a later
                  phase.
                </p>
                <Button
                  type="button"
                  variant="danger"
                  className="mt-6"
                  onClick={() => setConfirmOpen(true)}
                  disabled={busy}
                >
                  Cancel appointment
                </Button>
              </div>
            ) : null}

            {isCancelled ? (
              <div className="mt-10 rounded-[1.5rem] border border-line bg-line-faint p-7">
                <h2 className="font-display text-2xl text-ink">This appointment was cancelled.</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  {appointment.cancelledBy === "admin"
                    ? "You cancelled this booking. The slot is available again."
                    : "The customer cancelled this booking. The slot is available again."}
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <ConfirmDialog
          open={confirmOpen}
          title="Cancel this appointment?"
          description={`"${appointment.serviceName}" for ${appointment.customerName} on ${formatAppointmentDate(appointment.appointmentDate)} (${appointment.timeSlot}) will be cancelled. This cannot be undone.`}
          confirmLabel="Cancel appointment"
          loadingLabel="Cancelling…"
          loading={cancelling}
          onConfirm={handleCancel}
          onCancel={() => setConfirmOpen(false)}
        />
      </Container>
    </section>
  );
}
