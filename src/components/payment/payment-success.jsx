"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import Container from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Spinner } from "@/components/auth/fields";
import { ApiError } from "@/lib/api";
import { getCheckoutSession } from "@/lib/payments-api";

const MAX_ATTEMPTS = 10;
const RETRY_MS = 3000;

export default function PaymentSuccess() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const isInvalidLink = !sessionId || !sessionId.startsWith("cs_");

  const [state, setState] = useState({ status: "verifying", error: null });
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (isInvalidLink) return undefined;

    let cancelled = false;
    let timer = null;
    let inFlight = false;

    const attempt = async (attemptNumber) => {
      if (inFlight) return;
      inFlight = true;
      try {
        const data = await getCheckoutSession(sessionId);
        if (cancelled) return;
        if (data?.paymentStatus === "paid") {
          setState({ status: "paid", error: null });
          return;
        }
        if (attemptNumber >= MAX_ATTEMPTS) {
          setState({ status: "pending", error: null });
          return;
        }
        setState({ status: "verifying", error: null });
        timer = window.setTimeout(() => attempt(attemptNumber + 1), RETRY_MS);
      } catch (error) {
        if (cancelled) return;
        if (error instanceof ApiError && error.status === 404) {
          setState({ status: "invalid", error: null });
          return;
        }
        if (attemptNumber >= MAX_ATTEMPTS) {
          setState({ status: "error", error });
          return;
        }
        setState({ status: "verifying", error: null });
        timer = window.setTimeout(() => attempt(attemptNumber + 1), RETRY_MS);
      } finally {
        inFlight = false;
      }
    };

    attempt(1);

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [sessionId, refreshKey, isInvalidLink]);

  const appointmentsLink = (
    <ButtonLink href="/dashboard/customer/appointments" variant="primary">
      View my appointments
    </ButtonLink>
  );

  if (state.status === "paid") {
    return (
      <section className="bg-paper">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto max-w-xl rounded-[2rem] border border-success/25 bg-success/5 p-10 text-center shadow-warm-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-success">Payment confirmed</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              Thank you — you’re booked and paid.
            </h1>
            <p className="mt-5 text-base leading-8 text-muted">
              Your payment has been verified and your appointment is confirmed. A summary is waiting in
              My Appointments.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">{appointmentsLink}</div>
          </div>
        </Container>
      </section>
    );
  }

  if (isInvalidLink || state.status === "invalid") {
    return (
      <section className="bg-paper">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Payment result</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              This payment link isn’t valid.
            </h1>
            <p className="mt-5 text-base leading-8 text-muted">
              We couldn’t find a checkout session for this link. If you paid, check My Appointments — your
              booking status there is always up to date.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">{appointmentsLink}</div>
          </div>
        </Container>
      </section>
    );
  }

  if (state.status === "error") {
    return (
      <section className="bg-paper">
        <Container className="py-20 sm:py-28">
          <div className="mx-auto max-w-xl text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Payment result</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              We couldn’t verify your payment yet.
            </h1>
            <p className="mt-5 text-base leading-8 text-muted">
              {state.error?.message || "Something went wrong while checking your payment status."} If you
              completed payment, your appointment will update as soon as confirmation arrives.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setState({ status: "verifying", error: null });
                  setRefreshKey((k) => k + 1);
                }}
              >
                Refresh status
              </Button>
              {appointmentsLink}
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const exhausted = state.status === "pending";

  return (
    <section className="bg-paper" aria-busy={!exhausted}>
      <Container className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Payment result</p>
          <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
            {exhausted ? "Still confirming your payment…" : "Confirming your payment…"}
          </h1>
          <div className="mt-8 flex justify-center" aria-hidden="true">
            <Spinner className="h-8 w-8 text-accent" />
          </div>
          <p className="mt-6 text-base leading-8 text-muted">
            {exhausted
              ? "Confirmation is taking longer than usual. Your appointment is not marked paid until the salon’s payment provider confirms — please check My Appointments shortly, or refresh the status."
              : "Payment confirmation can take a few seconds while our system verifies it with the payment provider. This page will update automatically — your appointment is only marked paid once confirmation arrives."}
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            {exhausted ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setState({ status: "verifying", error: null });
                  setRefreshKey((k) => k + 1);
                }}
              >
                Refresh status
              </Button>
            ) : null}
            {appointmentsLink}
          </div>
        </div>
      </Container>
    </section>
  );
}
