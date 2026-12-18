"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Field, Spinner, inputClasses } from "@/components/auth/fields";
import {
  AppointmentStatusBadge,
  PaymentStatusBadge,
} from "@/components/appointments/status-badges";
import { notify } from "@/lib/toast";
import { ApiError } from "@/lib/api";
import {
  cancelAdminAppointment,
  confirmAppointment,
  listAdminAppointments,
} from "@/lib/appointments-api";
import { formatDuration, formatPrice } from "@/lib/services-api";
import { formatAppointmentDate, formatRequestDate } from "@/lib/appointment-dates";

const PAGE_LIMIT = 10;

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "date_asc", label: "Appointment date: soonest" },
  { value: "date_desc", label: "Appointment date: latest" },
];

function ManagerSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-[1.5rem] border border-line bg-cream p-4">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-xl bg-sand-panel" />
          <div className="flex-1 space-y-3">
            <div className="h-4 w-1/3 animate-pulse rounded-full bg-line" />
            <div className="h-3 w-1/2 animate-pulse rounded-full bg-line-faint" />
          </div>
          <div className="h-10 w-24 animate-pulse rounded-full bg-line-faint" />
        </div>
      ))}
    </div>
  );
}

export default function AppointmentsManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [date, setDate] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const params = { status, date, search, sort, page, limit: PAGE_LIMIT };
  const paramsKey = JSON.stringify(params);
  const effectiveKey = `${paramsKey}|${retryKey}`;

  const [fetchState, setFetchState] = useState({ key: "", status: "loading", data: null, error: null });
  if (fetchState.key !== effectiveKey) {
    setFetchState({ key: effectiveKey, status: "loading", data: null, error: null });
  }

  useEffect(() => {
    if (searchInput === search) return undefined;
    const timer = window.setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 400);
    return () => window.clearTimeout(timer);
  }, [searchInput, search]);

  useEffect(() => {
    if (fetchState.status !== "loading") return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await listAdminAppointments(params);
        if (!cancelled) setFetchState({ key: effectiveKey, status: "success", data, error: null });
      } catch (error) {
        if (!cancelled) setFetchState({ key: effectiveKey, status: "error", data: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
    // params is derived from the individual filter states included in effectiveKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveKey, fetchState.status]);

  const appointments = fetchState.data?.appointments ?? [];
  const pagination = fetchState.data?.pagination ?? { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 };
  const hasFilters = Boolean(search || status || date || sort !== "newest");

  const applyUpdatedAppointment = (updated) => {
    setFetchState((current) => {
      if (!current.data) return current;
      return {
        ...current,
        data: {
          ...current.data,
          appointments: current.data.appointments.map((a) => (a.id === updated.id ? updated : a)),
        },
      };
    });
  };

  const handleRefetchToast = (error, fallbackMessage) => {
    if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
      notify.error(error.message || fallbackMessage);
      setRetryKey((k) => k + 1);
    } else {
      notify.error(error?.message || fallbackMessage);
    }
  };

  const handleConfirm = async (appointment) => {
    if (busyId) return;
    setBusyId(appointment.id);
    try {
      const updated = await confirmAppointment(appointment.id);
      if (updated) applyUpdatedAppointment(updated);
      notify.success("Appointment confirmed.");
    } catch (error) {
      handleRefetchToast(error, "Confirmation failed. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleCancel = async () => {
    if (!cancelTarget || cancelling) return;
    setCancelling(true);
    try {
      const updated = await cancelAdminAppointment(cancelTarget.id);
      if (updated) applyUpdatedAppointment(updated);
      notify.success("Appointment cancelled.");
    } catch (error) {
      handleRefetchToast(error, "Cancellation failed. Please try again.");
    } finally {
      setCancelling(false);
      setCancelTarget(null);
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setDate("");
    setSort("newest");
    setPage(1);
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Admin dashboard</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
          Manage appointments.
        </h1>
        <p className="mt-4 text-base leading-8 text-muted">
          Review every booking request, confirm pending appointments, and cancel when plans change.
        </p>
      </div>

      <form
        className="mt-10 grid gap-4 border-y border-line py-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
        role="search"
      >
        <Field label="Search customer or service" htmlFor="admin-appointment-search">
          <input
            id="admin-appointment-search"
            name="search"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Name, email, or service…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className={inputClasses(false)}
          />
        </Field>
        <Field label="Status" htmlFor="admin-appointment-status">
          <select
            id="admin-appointment-status"
            name="status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          >
            <option value="">All statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </Field>
        <Field label="Appointment date" htmlFor="admin-appointment-date">
          <input
            id="admin-appointment-date"
            name="date"
            type="date"
            value={date}
            onChange={(event) => {
              setDate(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          />
          {date ? (
            <button
              type="button"
              onClick={() => {
                setDate("");
                setPage(1);
              }}
              className="mt-2 rounded-full text-xs font-medium text-accent-deep underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Clear date
            </button>
          ) : null}
        </Field>
        <Field label="Sort by" htmlFor="admin-appointment-sort">
          <select
            id="admin-appointment-sort"
            name="sort"
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </Field>
      </form>

      <p aria-live="polite" className="mt-8 text-sm text-muted">
        {fetchState.status === "success"
          ? `${pagination.total} ${pagination.total === 1 ? "appointment" : "appointments"} found`
          : " "}
      </p>

      <div className="mt-5" aria-busy={fetchState.status === "loading"}>
        {fetchState.status === "loading" ? (
          <ManagerSkeleton />
        ) : fetchState.status === "error" ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-ink">Appointments could not be loaded.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {fetchState.error?.message || "Something went wrong while fetching appointments."}
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-7"
              onClick={() => setRetryKey((k) => k + 1)}
            >
              Try again
            </Button>
          </div>
        ) : appointments.length === 0 ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-balance text-ink">
              {hasFilters ? "No appointments match these filters." : "No appointments yet."}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {hasFilters
                ? "Try a different search or filter, or clear everything to see all bookings."
                : "When customers book services, their requests will appear here."}
            </p>
            {hasFilters ? (
              <Button type="button" variant="secondary" className="mt-7" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {appointments.map((appointment) => (
                <li
                  key={appointment.id}
                  className="flex flex-col gap-4 rounded-[1.5rem] border border-line bg-cream p-4 shadow-warm-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:w-28">
                    {appointment.serviceImageUrl ? (
                      <Image src={appointment.serviceImageUrl} alt="" fill sizes="112px" className="object-cover" />
                    ) : (
                      <span aria-hidden="true" className="flex h-full items-center justify-center font-display text-2xl text-accent">
                        {(appointment.serviceName || "G").charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/admin/appointments/${appointment.id}`}
                      className="rounded font-display text-xl leading-tight text-ink transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {appointment.serviceName}
                    </Link>
                    <p className="mt-1 truncate text-sm text-ink-soft">
                      {appointment.customerName} · {appointment.customerEmail}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      {appointment.serviceCategory} · {formatAppointmentDate(appointment.appointmentDate)} ·{" "}
                      {appointment.timeSlot}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      <span className="tabular-nums">{formatPrice(appointment.servicePrice)}</span> ·{" "}
                      <span className="tabular-nums">{formatDuration(appointment.serviceDurationMinutes)}</span> ·
                      Requested {formatRequestDate(appointment.createdAt)}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <AppointmentStatusBadge status={appointment.appointmentStatus} />
                      <PaymentStatusBadge status={appointment.paymentStatus} />
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                    <ButtonLink
                      href={`/dashboard/admin/appointments/${appointment.id}`}
                      variant="secondary"
                      className="px-4 py-2 text-sm"
                    >
                      View details
                    </ButtonLink>
                    {appointment.appointmentStatus === "pending" ? (
                      <Button
                        type="button"
                        variant="secondary"
                        className="px-4 py-2 text-sm"
                        disabled={busyId === appointment.id}
                        onClick={() => handleConfirm(appointment)}
                      >
                        {busyId === appointment.id ? (
                          <>
                            <Spinner /> Confirming…
                          </>
                        ) : (
                          "Confirm"
                        )}
                      </Button>
                    ) : null}
                    {appointment.appointmentStatus === "pending" ||
                    appointment.appointmentStatus === "confirmed" ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="px-4 py-2 text-sm text-error hover:bg-error/5 hover:text-error"
                        disabled={busyId === appointment.id}
                        onClick={() => setCancelTarget(appointment)}
                      >
                        Cancel
                      </Button>
                    ) : null}
                  </div>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 ? (
              <nav aria-label="Appointments pagination" className="mt-10 flex items-center justify-center gap-4">
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <p aria-live="polite" className="text-sm tabular-nums text-muted">
                  Page {pagination.page} of {pagination.totalPages}
                </p>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                >
                  Next
                </Button>
              </nav>
            ) : null}
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this appointment?"
        description={
          cancelTarget
            ? `"${cancelTarget.serviceName}" for ${cancelTarget.customerName} on ${formatAppointmentDate(cancelTarget.appointmentDate)} (${cancelTarget.timeSlot}) will be cancelled. This cannot be undone.`
            : ""
        }
        confirmLabel="Cancel appointment"
        loadingLabel="Cancelling…"
        loading={cancelling}
        onConfirm={handleCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </Container>
  );
}
