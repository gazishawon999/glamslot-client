"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import { Button, ButtonLink } from "@/components/ui/button";
import ServiceCard from "@/components/services/service-card";
import { getFeaturedServices } from "@/lib/services-api";

function FeaturedSkeleton() {
  return (
    <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3" aria-hidden="true">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="overflow-hidden rounded-[1.75rem] border border-line bg-cream">
          <div className="aspect-[4/3] animate-pulse bg-sand-panel" />
          <div className="space-y-3 p-6">
            <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
            <div className="h-6 w-3/4 animate-pulse rounded-full bg-line" />
            <div className="h-4 w-full animate-pulse rounded-full bg-line-faint" />
            <div className="h-4 w-5/6 animate-pulse rounded-full bg-line-faint" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FeaturedServices() {
  const [state, setState] = useState({ status: "loading", services: [], error: null });
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const services = await getFeaturedServices();
        if (!cancelled) setState({ status: "success", services, error: null });
      } catch (error) {
        if (!cancelled) setState({ status: "error", services: [], error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  return (
    <section className="bg-cream py-20 sm:py-24" aria-labelledby="featured-services-heading">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Featured services"
            title="Signature treatments, selected with care."
            description="A glimpse of the services you will be able to book."
          />
          <ButtonLink href="/services" variant="secondary" className="self-start">
            View all services
          </ButtonLink>
        </div>

        {state.status === "loading" ? (
          <FeaturedSkeleton />
        ) : state.status === "error" ? (
          <div className="mt-12 rounded-[1.75rem] border border-line bg-paper/70 p-10 text-center">
            <h3 className="font-display text-2xl text-ink">Featured services could not be loaded.</h3>
            <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-muted">
              {state.error?.message || "Something went wrong while fetching featured services."}
            </p>
            <Button
              type="button"
              variant="secondary"
              className="mt-6"
              onClick={() => {
                setState({ status: "loading", services: [], error: null });
                setRetryKey((k) => k + 1);
              }}
            >
              Try again
            </Button>
          </div>
        ) : state.services.length === 0 ? (
          <p className="mt-12 rounded-[1.75rem] border border-line bg-paper/70 p-10 text-center text-sm leading-7 text-muted">
            Featured services will appear here once the salon catalog is live.{" "}
            <Link href="/services" className="font-medium text-accent-deep underline-offset-4 hover:underline">
              Browse services
            </Link>
          </p>
        ) : (
          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {state.services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        )}
      </Container>
    </section>
  );
}
