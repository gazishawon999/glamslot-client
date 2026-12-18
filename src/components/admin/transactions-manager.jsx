"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Field, inputClasses } from "@/components/auth/fields";
import { PaymentStatusBadge } from "@/components/appointments/status-badges";
import { listAdminTransactions } from "@/lib/payments-api";
import { formatPrice } from "@/lib/services-api";
import { formatRequestDateTime } from "@/lib/appointment-dates";

const PAGE_LIMIT = 10;

function TransactionsSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex items-center gap-4 rounded-[1.5rem] border border-line bg-cream p-4">
          <div className="h-20 w-20 shrink-0 animate-pulse rounded-full bg-sand-panel" />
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

function formatAmount(transaction) {
  const currency = (transaction.currency || "bdt").toLowerCase();
  if (currency === "bdt") {
    return formatPrice(transaction.amount);
  }
  const amount = Number(transaction.amount);
  const grouped = Number.isFinite(amount) ? amount.toLocaleString("en-US") : "—";
  return `${grouped} ${currency.toUpperCase()}`;
}

function shortenSessionRef(sessionId) {
  if (!sessionId) return "—";
  return sessionId.length > 18 ? `${sessionId.slice(0, 18)}…` : sessionId;
}

export default function TransactionsManager() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);

  const params = { search, page, limit: PAGE_LIMIT };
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
        const data = await listAdminTransactions(params);
        if (!cancelled) setFetchState({ key: effectiveKey, status: "success", data, error: null });
      } catch (error) {
        if (!cancelled) setFetchState({ key: effectiveKey, status: "error", data: null, error });
      }
    })();
    return () => {
      cancelled = true;
    };
    // params is derived from the search/page state included in effectiveKey.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effectiveKey, fetchState.status]);

  const transactions = fetchState.data?.transactions ?? [];
  const pagination = fetchState.data?.pagination ?? { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 };
  const hasSearch = Boolean(search);

  const clearSearch = () => {
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Admin dashboard</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
          Transactions.
        </h1>
        <p className="mt-4 text-base leading-8 text-muted">
          Verified successful payments from Stripe Checkout, newest first.
        </p>
      </div>

      <form
        className="mt-10 border-y border-line py-6"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
        role="search"
      >
        <div className="max-w-md">
          <Field label="Search customer or service" htmlFor="admin-transaction-search">
            <input
              id="admin-transaction-search"
              name="search"
              type="search"
              autoComplete="off"
              spellCheck={false}
              placeholder="Customer name, email, or service…"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className={inputClasses(false)}
            />
          </Field>
        </div>
      </form>

      <p aria-live="polite" className="mt-8 text-sm text-muted">
        {fetchState.status === "success"
          ? `${pagination.total} ${pagination.total === 1 ? "transaction" : "transactions"} found`
          : " "}
      </p>

      <div className="mt-5" aria-busy={fetchState.status === "loading"}>
        {fetchState.status === "loading" ? (
          <TransactionsSkeleton />
        ) : fetchState.status === "error" ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-ink">Transactions could not be loaded.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {fetchState.error?.message || "Something went wrong while fetching transactions."}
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
        ) : transactions.length === 0 ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-balance text-ink">
              {hasSearch ? "No transactions match your search." : "No transactions yet."}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {hasSearch
                ? "Try a different name or email, or clear the search to see everything."
                : "Successful payments will appear here as soon as customers check out."}
            </p>
            {hasSearch ? (
              <Button type="button" variant="secondary" className="mt-7" onClick={clearSearch}>
                Clear search
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {transactions.map((transaction) => (
                <li
                  key={transaction.id}
                  className="flex flex-col gap-4 rounded-[1.5rem] border border-line bg-cream p-4 shadow-warm-sm sm:flex-row sm:items-center sm:p-5"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-sand font-display text-2xl text-accent" aria-hidden="true">
                    {(transaction.serviceName || "G").charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/dashboard/admin/appointments/${transaction.appointmentId}`}
                      className="rounded font-display text-xl leading-tight text-ink transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                    >
                      {transaction.serviceName}
                    </Link>
                    <p className="mt-1 truncate text-sm text-ink-soft">
                      {transaction.customerName || "—"} · {transaction.customerEmail || "—"}
                    </p>
                    <p className="mt-1 text-sm text-muted">
                      Paid {formatRequestDateTime(transaction.paidAt)}
                      {transaction.stripeCheckoutSessionId ? (
                        <>
                          {" "}·{" "}
                          <span title={transaction.stripeCheckoutSessionId} className="tabular-nums">
                            {shortenSessionRef(transaction.stripeCheckoutSessionId)}
                          </span>
                        </>
                      ) : null}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <PaymentStatusBadge status={transaction.paymentStatus} />
                      {transaction.needsReconciliation ? (
                        <span className="inline-flex items-center rounded-full bg-error/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-error">
                          Needs reconciliation
                        </span>
                      ) : null}
                    </div>
                  </div>
                  <p className="shrink-0 text-base font-semibold tabular-nums text-ink">
                    {formatAmount(transaction)}
                  </p>
                </li>
              ))}
            </ul>

            {pagination.totalPages > 1 ? (
              <nav aria-label="Transactions pagination" className="mt-10 flex items-center justify-center gap-4">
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
    </Container>
  );
}
