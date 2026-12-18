"use client";

import { useEffect, useState } from "react";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { StatCards, StatCardsSkeleton } from "./stat-cards";
import { getAdminStats } from "@/lib/dashboard-api";

export default function AdminOverview() {
  const [state, setState] = useState({ status: "loading", stats: null, error: null });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const stats = await getAdminStats();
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
    <section aria-label="Salon statistics" className="bg-paper">
      <Container className="pt-14 sm:pt-20">
        <p className="font-display text-2xl text-ink">The salon at a glance</p>

        <div className="mt-6" aria-busy={state.status === "loading"}>
          {state.status === "loading" ? (
            <StatCardsSkeleton count={7} />
          ) : state.status === "error" ? (
            <div className="rounded-[1.5rem] border border-line bg-cream p-8 text-center shadow-warm-sm">
              <p className="font-display text-2xl text-ink">Statistics could not be loaded.</p>
              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
                {state.error?.message || "Something went wrong while loading salon statistics."}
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
                { label: "Total customers", value: state.stats?.totalCustomers ?? 0 },
                { label: "Active services", value: state.stats?.totalActiveServices ?? 0 },
                { label: "Total appointments", value: state.stats?.totalAppointments ?? 0 },
                { label: "Pending appointments", value: state.stats?.pendingAppointments ?? 0 },
                { label: "Confirmed appointments", value: state.stats?.confirmedAppointments ?? 0 },
                { label: "Cancelled appointments", value: state.stats?.cancelledAppointments ?? 0 },
                { label: "Successful payments", value: state.stats?.successfulPayments ?? 0 },
              ]}
            />
          )}
        </div>
      </Container>
    </section>
  );
}
