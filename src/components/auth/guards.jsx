"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/providers/AuthProvider";
import { getRoleDashboard, resolvePostAuthRedirect } from "@/lib/redirect";
import { Button } from "@/components/ui/button";

function AuthLoading() {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-4 px-4 py-24 text-center" aria-busy="true">
      <span className="h-10 w-10 animate-spin rounded-full border-2 border-line-strong border-t-accent" aria-hidden="true" />
      <p className="text-sm text-muted">Checking your session…</p>
    </div>
  );
}

function BlockedNotice() {
  const { signOut } = useAuth();
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in");
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <p className="text-xs font-semibold uppercase tracking-[0.28em] text-error">Account access</p>
      <h1 className="mt-4 font-display text-3xl text-ink">This account has been blocked.</h1>
      <p className="mt-4 text-sm leading-7 text-muted">
        Protected GlamSlot features are unavailable for this account. Please contact the salon if you
        believe this is a mistake.
      </p>
      <Button type="button" className="mt-8" onClick={handleSignOut}>
        Sign out
      </Button>
    </div>
  );
}

export function RequireAuth({ role, children }) {
  const { user, isPending, isBlocked } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace(`/sign-in?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (role && user.role !== role) {
      router.replace(getRoleDashboard(user.role));
    }
  }, [isPending, user, role, pathname, router]);

  if (isPending || !user) return <AuthLoading />;
  if (isBlocked) return <BlockedNotice />;
  if (role && user.role !== role) return <AuthLoading />;

  return children;
}

export function GuestOnly({ children }) {
  const { user, isPending } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (user) {
      router.replace(
        resolvePostAuthRedirect({ next: searchParams.get("next"), role: user.role }),
      );
    }
  }, [user, searchParams, router]);

  if (isPending || user) return <AuthLoading />;

  return children;
}

export function RoleRedirect() {
  const { user, isPending, isBlocked } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      router.replace("/sign-in?next=%2Fdashboard");
      return;
    }
    router.replace(getRoleDashboard(user.role));
  }, [isPending, user, router]);

  if (!isPending && user && isBlocked) return <BlockedNotice />;

  return <AuthLoading />;
}
