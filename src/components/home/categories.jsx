"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import { serviceCategories } from "@/constants/home";
import { getServiceCategories } from "@/lib/services-api";

export default function Categories() {
  const [categories, setCategories] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getServiceCategories()
      .then((cats) => {
        if (!cancelled) setCategories(cats);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const hasApiCategories = categories !== null && categories.length > 0;

  return (
    <section className="bg-cream-section py-20 sm:py-24" aria-labelledby="categories-heading">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="Service categories"
            title="Every ritual, beautifully considered."
            description="From a fresh cut to a quiet facial, find the kind of care you need."
          />

          {categories === null ? (
            <div className="grid gap-4 sm:grid-cols-2" aria-busy="true" aria-hidden="true">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="rounded-[1.5rem] border border-line bg-cream p-6">
                  <div className="h-6 w-2/3 animate-pulse rounded-full bg-line" />
                  <div className="mt-4 h-4 w-1/3 animate-pulse rounded-full bg-line-faint" />
                </div>
              ))}
            </div>
          ) : hasApiCategories ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full items-center justify-between gap-4 rounded-[1.5rem] border border-line bg-cream p-6 transition hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-display text-xl text-ink transition-colors group-hover:text-accent-deep">
                        {category.name}
                      </span>
                      <span className="mt-1 block text-sm tabular-nums text-muted">
                        {category.count} {category.count === 1 ? "service" : "services"}
                      </span>
                    </span>
                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5 shrink-0 text-accent transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      aria-hidden="true"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
                    </svg>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2">
              {serviceCategories.map((category) => (
                <li key={category.name}>
                  <Link
                    href={`/services?category=${encodeURIComponent(category.name)}`}
                    className="group flex h-full flex-col rounded-[1.5rem] border border-line bg-cream p-6 transition hover:border-accent/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                  >
                    <span className="font-display text-xl text-ink transition-colors group-hover:text-accent-deep">
                      {category.name}
                    </span>
                    <span className="mt-2 text-sm leading-7 text-muted">{category.description}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Container>
    </section>
  );
}
