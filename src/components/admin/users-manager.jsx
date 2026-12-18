"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { Field, Spinner, inputClasses } from "@/components/auth/fields";
import { useAuth } from "@/components/providers/AuthProvider";
import { notify } from "@/lib/toast";
import { ApiError } from "@/lib/api";
import { listAdminUsers, setUserBlockedStatus } from "@/lib/users-api";
import { formatRequestDate } from "@/lib/appointment-dates";

const PAGE_LIMIT = 10;

function RolePill({ role }) {
  const isAdmin = role === "admin";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${
        isAdmin ? "bg-accent/10 text-accent-deep" : "bg-line-faint text-muted"
      }`}
    >
      {isAdmin ? "Admin" : "Customer"}
    </span>
  );
}

function AccountStatusPill({ isBlocked }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] ${
        isBlocked ? "bg-error/10 text-error" : "bg-success/10 text-[#4f6046]"
      }`}
    >
      {isBlocked ? "Blocked" : "Active"}
    </span>
  );
}

function UsersSkeleton() {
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

export default function UsersManager() {
  const { user: currentUser } = useAuth();

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [blockedFilter, setBlockedFilter] = useState("");
  const [page, setPage] = useState(1);
  const [retryKey, setRetryKey] = useState(0);
  const [busyId, setBusyId] = useState(null);
  const [dialogTarget, setDialogTarget] = useState(null);
  const [mutating, setMutating] = useState(false);

  const params = { search, role, isBlocked: blockedFilter, page, limit: PAGE_LIMIT };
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
        const data = await listAdminUsers(params);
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

  const users = fetchState.data?.users ?? [];
  const pagination = fetchState.data?.pagination ?? { page, limit: PAGE_LIMIT, total: 0, totalPages: 1 };
  const hasFilters = Boolean(search || role || blockedFilter);

  const applyUpdatedUser = (updated) => {
    setFetchState((current) => {
      if (!current.data) return current;
      return {
        ...current,
        data: {
          ...current.data,
          users: current.data.users.map((u) => (u.id === updated.id ? updated : u)),
        },
      };
    });
  };

  const handleRefetchToast = (error, fallbackMessage) => {
    if (error instanceof ApiError && (error.status === 409 || error.status === 404)) {
      notify.error(error.message || fallbackMessage);
      setRetryKey((k) => k + 1);
    } else {
      notify.error(error?.message || fallbackMessage);
    }
  };

  const handleToggleBlocked = async () => {
    if (!dialogTarget || mutating) return;
    const nextBlocked = !dialogTarget.user.isBlocked;
    setMutating(true);
    setBusyId(dialogTarget.user.id);
    try {
      const updated = await setUserBlockedStatus(dialogTarget.user.id, nextBlocked);
      if (updated) applyUpdatedUser(updated);
      notify.success(nextBlocked ? "User blocked." : "User unblocked.");
    } catch (error) {
      handleRefetchToast(
        error,
        nextBlocked ? "Block failed. Please try again." : "Unblock failed. Please try again.",
      );
    } finally {
      setMutating(false);
      setBusyId(null);
      setDialogTarget(null);
    }
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setRole("");
    setBlockedFilter("");
    setPage(1);
  };

  const dialogIsBlock = dialogTarget ? !dialogTarget.user.isBlocked : false;

  return (
    <Container className="py-14 sm:py-20">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Admin dashboard</p>
        <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
          Manage users.
        </h1>
        <p className="mt-4 text-base leading-8 text-muted">
          Review registered accounts and block or unblock customers when needed. Admin accounts cannot be
          blocked.
        </p>
      </div>

      <form
        className="mt-10 grid gap-4 border-y border-line py-6 md:grid-cols-[1.4fr_1fr_1fr]"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
        role="search"
      >
        <Field label="Search by name or email" htmlFor="admin-user-search">
          <input
            id="admin-user-search"
            name="search"
            type="search"
            autoComplete="off"
            spellCheck={false}
            placeholder="Name or email…"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            className={inputClasses(false)}
          />
        </Field>
        <Field label="Role" htmlFor="admin-user-role">
          <select
            id="admin-user-role"
            name="role"
            value={role}
            onChange={(event) => {
              setRole(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          >
            <option value="">All roles</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
        </Field>
        <Field label="Account status" htmlFor="admin-user-status">
          <select
            id="admin-user-status"
            name="isBlocked"
            value={blockedFilter}
            onChange={(event) => {
              setBlockedFilter(event.target.value);
              setPage(1);
            }}
            className={inputClasses(false)}
          >
            <option value="">All statuses</option>
            <option value="false">Active</option>
            <option value="true">Blocked</option>
          </select>
        </Field>
      </form>

      <p aria-live="polite" className="mt-8 text-sm text-muted">
        {fetchState.status === "success"
          ? `${pagination.total} ${pagination.total === 1 ? "user" : "users"} found`
          : " "}
      </p>

      <div className="mt-5" aria-busy={fetchState.status === "loading"}>
        {fetchState.status === "loading" ? (
          <UsersSkeleton />
        ) : fetchState.status === "error" ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-ink">Users could not be loaded.</h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {fetchState.error?.message || "Something went wrong while fetching users."}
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
        ) : users.length === 0 ? (
          <div className="rounded-[1.75rem] border border-line bg-cream p-10 text-center">
            <h2 className="font-display text-3xl text-balance text-ink">
              {hasFilters ? "No users match these filters." : "No users yet."}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-muted">
              {hasFilters
                ? "Try a different search or filter, or clear everything to see all accounts."
                : "Registered accounts will appear here."}
            </p>
            {hasFilters ? (
              <Button type="button" variant="secondary" className="mt-7" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : (
          <>
            <ul className="space-y-4">
              {users.map((user) => {
                const isSelf = Boolean(currentUser && user.id === currentUser.id);
                const isCustomer = user.role === "customer";
                const showBlockAction = isCustomer && !isSelf;
                return (
                  <li
                    key={user.id}
                    className="flex flex-col gap-4 rounded-[1.5rem] border border-line bg-cream p-4 shadow-warm-sm sm:flex-row sm:items-center sm:p-5"
                  >
                    <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full bg-sand">
                      {user.image ? (
                        <Image src={user.image} alt="" fill sizes="80px" className="object-cover" />
                      ) : (
                        <span aria-hidden="true" className="flex h-full items-center justify-center font-display text-2xl text-accent">
                          {(user.name || user.email || "G").charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate font-display text-xl leading-tight text-ink">{user.name || "—"}</p>
                        {isSelf ? (
                          <span className="rounded-full bg-accent/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-deep">
                            You
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 truncate text-sm text-muted">{user.email || "—"}</p>
                      <p className="mt-1 text-sm text-muted">Joined {formatRequestDate(user.createdAt)}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <RolePill role={user.role} />
                        <AccountStatusPill isBlocked={user.isBlocked} />
                      </div>
                    </div>
                    {showBlockAction ? (
                      <div className="flex flex-wrap gap-2 sm:flex-nowrap">
                        {user.isBlocked ? (
                          <Button
                            type="button"
                            variant="secondary"
                            className="px-4 py-2 text-sm"
                            disabled={busyId === user.id}
                            onClick={() => setDialogTarget({ user })}
                          >
                            {busyId === user.id ? (
                              <>
                                <Spinner /> Unblocking…
                              </>
                            ) : (
                              "Unblock"
                            )}
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            className="px-4 py-2 text-sm text-error hover:bg-error/5 hover:text-error"
                            disabled={busyId === user.id}
                            onClick={() => setDialogTarget({ user })}
                          >
                            Block
                          </Button>
                        )}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>

            {pagination.totalPages > 1 ? (
              <nav aria-label="Users pagination" className="mt-10 flex items-center justify-center gap-4">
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
        open={Boolean(dialogTarget)}
        title={dialogIsBlock ? "Block this user?" : "Unblock this user?"}
        description={
          dialogTarget
            ? dialogIsBlock
              ? `"${dialogTarget.user.name || dialogTarget.user.email}" (${dialogTarget.user.email}) will lose access to GlamSlot and be signed out immediately.`
              : `"${dialogTarget.user.name || dialogTarget.user.email}" (${dialogTarget.user.email}) will be able to sign in again.`
            : ""
        }
        confirmLabel={dialogIsBlock ? "Block user" : "Unblock user"}
        loadingLabel={dialogIsBlock ? "Blocking…" : "Unblocking…"}
        loading={mutating}
        onConfirm={handleToggleBlocked}
        onCancel={() => setDialogTarget(null)}
      />
    </Container>
  );
}
