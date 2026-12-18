"use client";

import { useEffect, useState } from "react";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { StatCards, StatCardsSkeleton } from "./stat-cards";
import { getCustomerStats } from "@/lib/dashboard-api";

export default function CustomerOverview() {
  const [state, setState] = useState({ status: "loading", stats: null, error: null });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stats = await getCustomerStats();
        if (!cancelled) setState({ status: "success", stats, error: null });
      } catch (error) {
        if (!cancelled) setState({ status: "error", stats: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  return (
    <section aria-label="Appointment statistics" className="bg-paper">
      <Container className="pt-14 sm:pt-20">
        <p className="font-display text-2xl text-ink">Your appointments at a glance</p>

        <div className="mt-6" aria-busy={state.status === "loading"}>
          {state.status === "loading" ? (
            <StatCardsSkeleton count={4} />
          ) : state.status === "error" ? (
            <div className="rounded-[1.5rem] border border-line bg-cream p-8 text-center shadow-warm-sm">
              <p className="font-display text-2xl text-ink">Statistics could not be loaded.</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                {state.error?.message || "Something went wrong while loading your dashboard statistics."}
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mt-6"
                onClick={() => {
                  setState({ status: "loading", stats: null, error: null });
                  setRetryKey((k) => k + 1);
                }}
              >
                Try again
              </Button>
            </div>
          ) : (
            <StatCards
              stats={[
                { label: "Total appointments", value: state.stats?.total ?? 0 },
                { label: "Pending", value: state.stats?.pending ?? 0 },
                { label: "Confirmed", value: state.stats?.confirmed ?? 0 },
                { label: "Cancelled", value: state.stats?.cancelled ?? 0 },
              ]}
            />
          )}
        </div>
      </Container>
    </section>
  );
}
