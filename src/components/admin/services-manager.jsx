"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Field, inputClasses } from "@/components/auth/fields";
import { notify } from "@/lib/toast";
import {
  deleteService,
  formatDuration,
  formatPrice,
  getServiceCategories,
  listAdminServices,
  updateServiceStatus,
} from "@/lib/services-api";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "oldest", label: "Oldest first" },
];
const PAGE_LIMIT = 12;

function ManagerSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-2xl border border-line bg-cream p-4">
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

export default function ServicesManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [categories, setCategories] = useState([]);
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const params = { search, category, status, sort, page, limit: PAGE_LIMIT };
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
    if (fetchState.status !== "loading") return undefined;
    let cancelled = false;
    (async () => {
      try {
        const data = await listAdminServices(params);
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

  const services = fetchState.data?.services ?? [];
  const pagination = fetchState.data?.pagination ?? { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 };

  const applyUpdatedService = (updated) => {
    setFetchState((current) => {
      if (!current.data) return current;
      return {
        ...current,
        data: {
          ...current.data,
          services: current.data.services.map((s) => (s.id === updated.id ? updated : s)),
        },
      };
    });
  };

  const handleToggleStatus = async (service) => {
    if (busyId) return;
    const nextStatus = service.status === "active" ? "inactive" : "active";
    setBusyId(service.id);
    try {
      const updated = await updateServiceStatus(service.id, nextStatus);
      if (updated) applyUpdatedService(updated);
      notify.success(nextStatus === "active" ? "Service activated." : "Service deactivated.");
    } catch (error) {
      notify.error(error?.message || "Status could not be updated. Please try again.");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    try {
      await deleteService(deleteTarget.id);
      notify.success("Service deleted.");
      setDeleteTarget(null);
      setRetryKey((k) => k + 1);
    } catch (error) {
      notify.error(error?.message || "Service could not be deleted. Please try again.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-xl">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Admin dashboard</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
            Manage services.
          </h1>
          <p className="mt-4 text-base leading-8 text-muted">
            Create, edit, activate, and remove salon services. Only active services appear on the public
            catalog.
          </p>
        </div>
        <ButtonLink href="/dashboard/admin/services/new" variant="primary">
          Add service
        </ButtonLink>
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
        <Field label="Search by name" htmlFor="admin-service-search">
          <input
            id="admin-service-search"
            name="search"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Search services…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className={inputClasses(false)}
          />
        </Field>
        <Field label="Category" htmlFor="admin-service-category">
          <select
            id="admin-service-category"
            name="category"
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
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
        <Field label="Status" htmlFor="admin-service-status">
          <select
            id="admin-service-status"
            name="status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </Field>
        <Field label="Sort by" htmlFor="admin-service-sort">
          <select
            id="admin-service-sort"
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
          ? `${pagination.total} ${pagination.total === 1 ? "service" : "services"} in total`
          : " "}
      </p>

      <div className="mt-5" aria-busy={fetchState.status === "loading"}>
        {fetchState.status === "loading" ? (
          <ManagerSkeleton />
        ) : fetchState.status === "error" ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-ink">Services could not be loaded.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {fetchState.error?.message || "Something went wrong while fetching services. Please try again."}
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
        ) : services.length === 0 ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-balance text-ink">No services yet.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              Add your first salon service to start building the public catalog.
            </p>
            <ButtonLink href="/dashboard/admin/services/new" variant="primary" className="mt-7">
              Add service
            </ButtonLink>
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {services.map((service) => (
                <li
                  key={service.id}
                  className="flex flex-col gap-4 rounded-[1.5rem] border border-line bg-cream p-4 shadow-warm-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-xl bg-sand sm:w-28">
                    <Image
                      src={service.imageUrl}
                      alt=""
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-3">
                      <Link
                        href={`/dashboard/admin/services/${service.id}/edit`}
                        className="rounded font-display text-xl leading-tight text-ink transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        {service.name}
                      </Link>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${
                          service.status === "active"
                            ? "bg-accent/10 text-accent-deep"
                            : "bg-ink/8 text-muted"
                        }`}
                      >
                        {service.status}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-muted">
                      {service.category} · <span className="tabular-nums">{formatPrice(service.price)}</span> ·{" "}
                      <span className="tabular-nums">{formatDuration(service.durationMinutes)}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                    <ButtonLink
                      href={`/dashboard/admin/services/${service.id}/edit`}
                      variant="secondary"
                      className="px-4 py-2 text-sm"
                    >
                      Edit
                    </ButtonLink>
                    <Button
                      type="button"
                      variant="secondary"
                      className="px-4 py-2 text-sm"
                      disabled={busyId === service.id}
                      onClick={() => handleToggleStatus(service)}
                    >
                      {busyId === service.id
                        ? "Saving…"
                        : service.status === "active"
                          ? "Deactivate"
                          : "Activate"}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      className="px-4 py-2 text-sm text-error hover:bg-error/5 hover:text-error"
                      onClick={() => setDeleteTarget(service)}
                    >
                      Delete
                    </Button>
                  </div>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 ? (
              <nav aria-label="Admin services pagination" className="mt-10 flex items-center justify-center gap-4">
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
        open={Boolean(deleteTarget)}
        title="Delete this service?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be permanently removed from the catalog. This cannot be undone.`
            : ""
        }
        confirmLabel="Delete service"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </Container>
  );
}
