"use client";

import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { useAuth } from "@/components/providers/AuthProvider";

const ROLE_COPY = {
  customer: {
    eyebrow: "Customer dashboard",
    title: "Your GlamSlot dashboard",
    description:
      "You are securely signed in. Appointments, bookings and profile features will appear here in the next phases.",
  },
  admin: {
    eyebrow: "Admin dashboard",
    title: "Salon admin dashboard",
    description:
      "You are securely signed in with administrator access. Service, appointment and user management will appear here in the next phases.",
  },
};

export default function DashboardShell({ kind = "customer" }) {
  const { user } = useAuth();
  const copy = ROLE_COPY[kind] || ROLE_COPY.customer;
  const firstName = user?.name?.trim()?.split(/\s+/)[0];

  return (
    <Container className="py-16 sm:py-24">
      <div className="max-w-3xl rounded-[2rem] border border-line bg-cream p-8 shadow-warm-sm sm:p-12">
        <div className="flex items-center gap-4">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">{copy.eyebrow}</p>
          <span className="h-px w-12 bg-accent/40" aria-hidden="true" />
        </div>
        <h1 className="mt-6 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
          {firstName ? `Welcome, ${firstName}.` : copy.title}
        </h1>
        <p className="mt-5 max-w-xl text-base leading-8 text-muted">{copy.description}</p>

        {user ? (
          <dl className="mt-10 grid gap-5 rounded-2xl border border-line bg-paper/70 p-6 text-sm sm:grid-cols-3">
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Name</dt>
              <dd className="mt-1.5 truncate text-ink">{user.name || "—"}</dd>
            </div>
            <div className="min-w-0">
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Email</dt>
              <dd className="mt-1.5 truncate text-ink">{user.email || "—"}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Role</dt>
              <dd className="mt-1.5 capitalize text-ink">{user.role || "customer"}</dd>
            </div>
          </dl>
        ) : null}

        <div className="mt-10 flex flex-wrap gap-3">
          {kind === "admin" ? (
            <>
              <ButtonLink href="/dashboard/admin/services" variant="primary">
                Manage services
              </ButtonLink>
              <ButtonLink href="/dashboard/admin/appointments" variant="secondary">
                Manage appointments
              </ButtonLink>
              <ButtonLink href="/dashboard/admin/users" variant="secondary">
                Manage users
              </ButtonLink>
              <ButtonLink href="/dashboard/admin/transactions" variant="secondary">
                Transactions
              </ButtonLink>
              <ButtonLink href="/dashboard/admin/profile" variant="secondary">
                Profile
              </ButtonLink>
            </>
          ) : (
            <ButtonLink href="/dashboard/customer/appointments" variant="primary">
              My appointments
            </ButtonLink>
          )}
          {kind !== "admin" ? (
            <ButtonLink href="/dashboard/customer/profile" variant="secondary">
              Profile
            </ButtonLink>
          ) : null}
          <ButtonLink href="/services" variant="secondary">
            Browse services
          </ButtonLink>
          <ButtonLink href="/" variant="secondary">
            Back to home
          </ButtonLink>
        </div>
      </div>
    </Container>
  );
}
