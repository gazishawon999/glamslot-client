"use client";

import { useAuth } from "@/components/providers/AuthProvider";
import { ButtonLink } from "@/components/ui/button";

export default function HeroSignupLink() {
  const { user, isPending } = useAuth();

  if (isPending) {
    return (
      <span
        className="h-11 w-44 animate-pulse rounded-full bg-line-faint"
        aria-hidden="true"
      />
    );
  }

  if (user) {
    return null;
  }

  return (
    <ButtonLink href="/sign-up" variant="secondary">
      Create an account
    </ButtonLink>
  );
}
