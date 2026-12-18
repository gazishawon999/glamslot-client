"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";
import BookingForm from "@/components/appointments/booking-form";
import { ApiError } from "@/lib/api";
import { formatDuration, formatPrice, getService } from "@/lib/services-api";

export default function ServiceDetails({ id }) {
  const { user, isPending } = useAuth();
  const [state, setState] = useState({ status: "loading", service: null, error: null });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const service = await getService(id);
        if (!cancelled) setState({ status: "success", service, error: null });
      } catch (error) {
        if (!cancelled) setState({ status: "error", service: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id, retryKey]);

  if (state.status === "loading") {
    return (
      <section className="bg-paper" aria-busy="true">
        <Container className="py-16 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="aspect-[4/3] animate-pulse rounded-[2rem] bg-sand-panel lg:aspect-auto lg:min-h-[480px]" />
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
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Service details</p>
            <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              {isNotFound ? "This service could not be found." : "Service details could not be loaded."}
            </h1>
            <p className="mt-5 text-base leading-8 text-muted">
              {isNotFound
                ? "The service may have been removed, or the link is no longer valid. Browse the catalog to find another treatment."
                : state.error?.message || "Something went wrong while loading this service. Please try again."}
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              {isNotFound ? null : (
                <Button type="button" variant="secondary" onClick={() => setRetryKey((k) => k + 1)}>
                  Try again
                </Button>
              )}
              <Link
                href="/services"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink-soft px-6 py-3 text-sm font-medium tracking-[0.01em] text-paper transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper"
              >
                Back to services
              </Link>
            </div>
          </div>
        </Container>
      </section>
    );
  }

  const service = state.service;

  return (
    <section className="bg-paper" aria-labelledby="service-details-title">
      <Container className="py-12 sm:py-20">
        <Link
          href="/services"
          className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-5-5 5 5 5" />
          </svg>
          Back to services
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-sand shadow-warm lg:aspect-auto lg:min-h-[520px]">
            <Image
              src={service.imageUrl}
              alt={service.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
            {service.status !== "active" ? (
              <span className="absolute left-5 top-5 rounded-full bg-ink/85 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-paper">
                Inactive
              </span>
            ) : null}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">{service.category}</p>
            <h1 id="service-details-title" className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
              {service.name}
            </h1>

            <dl className="mt-8 grid grid-cols-2 gap-6 border-y border-line py-6">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Price</dt>
                <dd className="mt-2 text-xl font-semibold tabular-nums text-ink">{formatPrice(service.price)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Duration</dt>
                <dd className="mt-2 text-xl font-semibold tabular-nums text-ink">
                  {formatDuration(service.durationMinutes)}
                </dd>
              </div>
            </dl>

            <div className="mt-8 space-y-5">
              <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-ink-soft">About this service</h2>
              <p className="whitespace-pre-line text-base leading-8 text-muted">{service.description}</p>
            </div>

            {isPending ? (
              <div className="mt-10 rounded-[1.5rem] border border-dashed border-line-strong bg-cream p-7" aria-busy="true">
                <div className="h-7 w-44 animate-pulse rounded-full bg-line" />
                <div className="mt-4 h-4 w-2/3 animate-pulse rounded-full bg-line-faint" />
              </div>
            ) : user?.role === "admin" ? (
              <div className="mt-10 rounded-[1.5rem] border border-line bg-cream p-7">
                <h2 className="font-display text-2xl text-ink">Book this service</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  Admins manage the catalog from the admin dashboard and cannot submit customer booking
                  requests.
                </p>
                <ButtonLink href="/dashboard/admin/services" variant="secondary" className="mt-5">
                  Manage services
                </ButtonLink>
              </div>
            ) : service.status === "active" ? (
              <BookingForm service={service} />
            ) : (
              <div className="mt-10 rounded-[1.5rem] border border-dashed border-line-strong bg-cream p-7">
                <h2 className="font-display text-2xl text-ink">Book this service</h2>
                <p className="mt-3 text-sm leading-7 text-muted">
                  Booking is unavailable for this service right now. Please browse the catalog for other
                  treatments.
                </p>
              </div>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}
