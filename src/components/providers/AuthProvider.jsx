"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { apiFetch, clearAccessTokenCache } from "@/lib/api";
import { notify } from "@/lib/toast";

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}

export default function AuthProvider({ children }) {
  const router = useRouter();
  const { data, isPending, refetch } = authClient.useSession();
  const blockedCheckRef = useRef("");

  const user = data?.user ?? null;
  const session = data?.session ?? null;

  const signOut = useCallback(async () => {
    clearAccessTokenCache();
    await authClient.signOut();
    await refetch();
  }, [refetch]);

  useEffect(() => {
    if (!user) return;

    const checkKey = `${user.id}:${session?.id ?? ""}`;
    if (blockedCheckRef.current === checkKey) return;
    blockedCheckRef.current = checkKey;

    let cancelled = false;

    (async () => {
      try {
        await apiFetch("/auth-test/me");
      } catch (error) {
        if (cancelled || error?.status !== 403) return;
        await signOut();
        notify.error("Your account has been blocked. Please contact the salon for help.");
        router.push("/sign-in");
        router.refresh();
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user, session, signOut, router]);

  const value = useMemo(
    () => ({
      user,
      session,
      isPending,
      isAuthenticated: Boolean(user),
      isBlocked: Boolean(user?.isBlocked),
      role: user?.role ?? null,
      signOut,
      refetch,
    }),
    [user, session, isPending, signOut, refetch],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
