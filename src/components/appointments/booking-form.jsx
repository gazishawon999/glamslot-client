"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field, Spinner, inputClasses } from "@/components/auth/fields";
import { notify } from "@/lib/toast";
import { ApiError } from "@/lib/api";
import { createAppointment, getAppointmentSlots } from "@/lib/appointments-api";
import { getBookingDateBounds, getDhakaTodayString } from "@/lib/appointment-dates";

export default function BookingForm({ service }) {
  const router = useRouter();
  const bounds = useMemo(() => getBookingDateBounds(), []);
  const slotsHeadingRef = useRef(null);

  const [date, setDate] = useState(() => getDhakaTodayString());
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const fetchKey = date ? `${service.id}|${date}|${retryKey}` : "";
  const [slotsState, setSlotsState] = useState({ key: "", status: "idle", slots: [], error: null });
  if (fetchKey && slotsState.key !== fetchKey) {
    setSlotsState({ key: fetchKey, status: "loading", slots: [], error: null });
  }

  useEffect(() => {
    if (!date) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await getAppointmentSlots(service.id, date);
        if (!cancelled) {
          setSlotsState({ key: fetchKey, status: "success", slots: data?.slots ?? [], error: null });
        }
      } catch (error) {
        if (!cancelled) {
          setSlotsState({ key: fetchKey, status: "error", slots: [], error });
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [date, fetchKey, service.id]);

  const handleDateChange = (event) => {
    setDate(event.target.value);
    setSelectedSlot(null);
    if (errors.date) setErrors((current) => ({ ...current, date: null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {
      date: date ? null : "Please choose an appointment date.",
      timeSlot: selectedSlot ? null : "Please choose an available time slot.",
    };
    setErrors(nextErrors);
    setFormError(null);

    if (nextErrors.date || nextErrors.timeSlot) {
      if (nextErrors.date) {
        document.getElementById("appointment-date")?.focus();
      } else {
        slotsHeadingRef.current?.focus();
      }
      return;
    }

    setSubmitting(true);
    try {
      await createAppointment({
        serviceId: service.id,
        appointmentDate: date,
        timeSlot: selectedSlot,
        message: message.trim() ? message.trim() : "",
      });
      notify.success("Appointment booked.");
      router.push("/dashboard/customer/appointments");
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        const text = "That slot was just booked by someone else. Please choose another time.";
        setFormError(text);
        setSelectedSlot(null);
        setRetryKey((k) => k + 1);
        notify.error(text);
      } else {
        const text = error?.message || "Booking failed. Please try again.";
        setFormError(text);
        notify.error(text);
      }
      setSubmitting(false);
    }
  };

  const slotsLoading = slotsState.status === "loading" || slotsState.status === "idle";

  return (
    <div className="mt-10 rounded-[1.5rem] border border-line bg-cream p-7 shadow-warm-sm">
      <h2 className="font-display text-2xl text-ink">Book this service</h2>
      <p className="mt-2 text-sm leading-7 text-muted">
        Choose a date and an available time slot. Your request starts as pending while the salon confirms.
      </p>

      <form onSubmit={handleSubmit} noValidate className="mt-6">
        {formError ? (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error"
          >
            {formError}
          </div>
        ) : null}

        <div className="flex flex-col gap-6">
          <Field
            label="Appointment date"
            htmlFor="appointment-date"
            error={errors.date}
            hint="Appointments can be booked for today through the next 180 days (Asia/Dhaka)."
          >
            <input
              id="appointment-date"
              name="appointmentDate"
              type="date"
              min={bounds.min}
              max={bounds.max}
              value={date}
              onChange={handleDateChange}
              aria-invalid={Boolean(errors.date)}
              aria-describedby={errors.date ? "appointment-date-error" : undefined}
              className={inputClasses(Boolean(errors.date))}
            />
          </Field>

          <div>
            <p
              id="appointment-slot-label"
              ref={slotsHeadingRef}
              tabIndex={-1}
              className="mb-2 text-sm font-medium text-ink-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Time slot
            </p>
            {slotsState.status === "error" ? (
              <div className="flex flex-wrap items-center gap-3">
                <p role="alert" className="text-sm text-error">
                  {slotsState.error?.message || "Available slots could not be loaded."}
                </p>
                <Button type="button" variant="secondary" className="px-4 py-2 text-sm" onClick={() => setRetryKey((k) => k + 1)}>
                  Retry
                </Button>
              </div>
            ) : (
              <div
                role="group"
                aria-labelledby="appointment-slot-label"
                aria-busy={slotsLoading}
                className="grid grid-cols-2 gap-2 sm:grid-cols-3"
              >
                {slotsLoading
                  ? Array.from({ length: 10 }).map((_, index) => (
                      <span key={index} aria-hidden="true" className="h-11 animate-pulse rounded-full bg-line-faint" />
                    ))
                  : slotsState.slots.map((slot) => {
                      const selected = selectedSlot === slot.timeSlot;
                      return (
                        <button
                          key={slot.timeSlot}
                          type="button"
                          disabled={!slot.available || submitting}
                          aria-pressed={selected}
                          aria-label={slot.available ? slot.timeSlot : `${slot.timeSlot} (booked)`}
                          onClick={() => {
                            setSelectedSlot(slot.timeSlot);
                            if (errors.timeSlot) setErrors((current) => ({ ...current, timeSlot: null }));
                          }}
                          className={
                            selected
                              ? "rounded-full border border-accent bg-accent px-3 py-2.5 text-sm font-medium text-paper transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                              : slot.available
                                ? "rounded-full border border-line-strong bg-paper px-3 py-2.5 text-sm text-ink-soft transition hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-cream"
                                : "cursor-not-allowed rounded-full border border-line bg-line-faint px-3 py-2.5 text-sm text-faint"
                          }
                        >
                          {slot.timeSlot}
                        </button>
                      );
                    })}
              </div>
            )}
            {errors.timeSlot ? (
              <p role="alert" className="mt-2 text-sm text-error">
                {errors.timeSlot}
              </p>
            ) : null}
          </div>

          <Field label="Additional message (optional)" htmlFor="appointment-message" error={errors.message}>
            <textarea
              id="appointment-message"
              name="message"
              rows="3"
              maxLength={500}
              placeholder="Anything the salon should know? (optional)"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? "appointment-message-error" : undefined}
              className={`${inputClasses(Boolean(errors.message))} resize-y`}
            />
          </Field>
        </div>

        <Button type="submit" disabled={submitting || slotsLoading} className="mt-7 w-full">
          {submitting ? (
            <>
              <Spinner /> Booking…
            </>
          ) : (
            "Book appointment"
          )}
        </Button>
      </form>
    </div>
  );
}
