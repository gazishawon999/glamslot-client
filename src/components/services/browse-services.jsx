"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Field, inputClasses } from "@/components/auth/fields";
import ServiceCard from "./service-card";
import { getServiceCategories, listServices } from "@/lib/services-api";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "oldest", label: "Oldest first" },
];
const SORT_VALUES = new Set(SORT_OPTIONS.map((option) => option.value));
const PAGE_LIMIT = 12;

function parseQuery(searchParams) {
  const page = Number.parseInt(searchParams.get("page") ?? "1", 10);
  const sort = searchParams.get("sort") ?? "newest";
  return {
    search: searchParams.get("search") ?? "",
    category: searchParams.get("category") ?? "",
    sort: SORT_VALUES.has(sort) ? sort : "newest",
    page: Number.isFinite(page) && page >= 1 ? page : 1,
  };
}

function SkeletonCard() {
  return (
    <div className="overflow-hidden rounded-[1.75rem] border border-line bg-cream" aria-hidden="true">
      <div className="aspect-[4/3] animate-pulse bg-sand-panel" />
      <div className="space-y-3 p-6">
        <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
        <div className="h-6 w-3/4 animate-pulse rounded-full bg-line" />
        <div className="h-4 w-full animate-pulse rounded-full bg-line-faint" />
        <div className="h-4 w-5/6 animate-pulse rounded-full bg-line-faint" />
      </div>
    </div>
  );
}

export default function BrowseServices() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const gridRef = useRef(null);

  const query = useMemo(() => parseQuery(searchParams), [searchParams]);
  const queryKey = JSON.stringify(query);

  const [input, setInput] = useState(query.search);
  const [prevSearchParam, setPrevSearchParam] = useState(query.search);
  if (query.search !== prevSearchParam) {
    setPrevSearchParam(query.search);
    setInput(query.search);
  }

  const [categories, setCategories] = useState([]);
  const [retryKey, setRetryKey] = useState(0);
  const [fetchState, setFetchState] = useState({ key: "", status: "loading", data: null, error: null });
  const effectiveKey = `${queryKey}|${retryKey}`;

  if (fetchState.key !== effectiveKey) {
    setFetchState({ key: effectiveKey, status: "loading", data: null, error: null });
  }

  const updateUrl = useCallback(
    (overrides) => {
      const merged = { ...query, ...overrides };
      const params = new URLSearchParams();
      if (merged.search) params.set("search", merged.search);
      if (merged.category) params.set("category", merged.category);
      if (merged.sort && merged.sort !== "newest") params.set("sort", merged.sort);
      if (merged.page > 1) params.set("page", String(merged.page));
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, query, router],
  );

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

  useEffect(() => {
    if (input === query.search) return undefined;
    const timer = window.setTimeout(() => {
      updateUrl({ search: input, page: 1 });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [input, query.search, updateUrl]);

  useEffect(() => {
    if (fetchState.status !== "loading") return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await listServices({ ...query, limit: PAGE_LIMIT });
        if (!cancelled) setFetchState({ key: effectiveKey, status: "success", data, error: null });
      } catch (error) {
        if (!cancelled) setFetchState({ key: effectiveKey, status: "error", data: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [effectiveKey, fetchState.status, query]);

  const hasActiveFilters = Boolean(query.search || query.category || query.sort !== "newest");
  const services = fetchState.data?.services ?? [];
  const pagination = fetchState.data?.pagination ?? { page: query.page, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

  const clearFilters = () => {
    setInput("");
    updateUrl({ search: "", category: "", sort: "newest", page: 1 });
  };

  const goToPage = (page) => {
    updateUrl({ page });
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    gridRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className="bg-paper" aria-labelledby="browse-services-title">
      <Container className="py-14 sm:py-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Browse services</p>
          <h1 id="browse-services-title" className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
            Find your next salon ritual.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-8 text-muted sm:text-lg">
            Explore active treatments and services from the salon catalog.
          </p>
        </div>

        <form
          className="mt-10 grid gap-4 border-y border-line py-6 md:grid-cols-[1.4fr_1fr_1fr]"
          onSubmit={(event) => {
            event.preventDefault();
            updateUrl({ search: input, page: 1 });
          }}
          role="search"
        >
          <Field label="Search by name" htmlFor="service-search">
            <input
              id="service-search"
              name="search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Search services…"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              className={inputClasses(false)}
            />
          </Field>
          <Field label="Category" htmlFor="service-category">
            <select
              id="service-category"
              name="category"
              value={query.category}
              onChange={(event) => updateUrl({ category: event.target.value, page: 1 })}
              className={inputClasses(false)}
            >
              <option value="">All categories</option>
              {categories.map((cat) => (
                <option key={cat.name} value={cat.name}>
                  {cat.name} ({cat.count})
                </option>
              ))}
            </select>
          </Field>
          <Field label="Sort by" htmlFor="service-sort">
            <select
              id="service-sort"
              name="sort"
              value={query.sort}
              onChange={(event) => updateUrl({ sort: event.target.value, page: 1 })}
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

        <div ref={gridRef} className="scroll-mt-28" aria-busy={fetchState.status === "loading"}>
          <p aria-live="polite" className="mt-8 text-sm text-muted">
            {fetchState.status === "success"
              ? `${pagination.total} ${pagination.total === 1 ? "service" : "services"} found`
              : " "}
          </p>

          {fetchState.status === "loading" ? (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
              {Array.from({ length: 6 }).map((_, index) => (
                <SkeletonCard key={index} />
              ))}
            </div>
          ) : fetchState.status === "error" ? (
            <div className="mt-6 rounded-[1.75rem] border border-line bg-cream p-10 text-center">
              <h2 className="font-display text-3xl text-ink">Services could not be loaded.</h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                {fetchState.error?.message || "Something went wrong while fetching services. Please try again."}
              </p>
              <Button type="button" variant="secondary" className="mt-7" onClick={() => setRetryKey((k) => k + 1)}>
                Try again
              </Button>
            </div>
          ) : services.length === 0 ? (
            <div className="mt-6 rounded-[1.75rem] border border-line bg-cream p-10 text-center">
              <h2 className="font-display text-3xl text-balance text-ink">No services match your search.</h2>
              <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
                Try a different name, or clear the filters to see the full catalog again.
              </p>
              {hasActiveFilters ? (
                <Button type="button" variant="secondary" className="mt-7" onClick={clearFilters}>
                  Clear filters
                </Button>
              ) : null}
            </div>
          ) : (
            <>
              <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:gap-8">
                {services.map((service) => (
                  <ServiceCard key={service.id} service={service} />
                ))}
              </div>

              {pagination.totalPages > 1 ? (
                <nav aria-label="Services pagination" className="mt-12 flex items-center justify-center gap-4">
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pagination.page <= 1}
                    onClick={() => goToPage(pagination.page - 1)}
                  >
                    Previous
                  </Button>
                  <p aria-live="polite" className="text-sm tabular-nums text-muted">
                    Page {pagination.page} of {pagination.totalPages}
                  </p>
                  <Button
                    type="button"
                    variant="secondary"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => goToPage(pagination.page + 1)}
                  >
                    Next
                  </Button>
                </nav>
              ) : null}
            </>
          )}
        </div>
      </Container>
    </section>
  );
}
