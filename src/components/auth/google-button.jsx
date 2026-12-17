"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { notify } from "@/lib/toast";
import { Spinner } from "./fields";

export default function GoogleButton({ callbackPath = "/", label = "Continue with Google" }) {
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);

    const callbackURL = new URL(callbackPath, window.location.origin).href;
    const { error } = await authClient.signIn.social({
      provider: "google",
      callbackURL,
    });

    if (error) {
      setLoading(false);
      notify.error("Google sign-in is currently unavailable. Please use email and password.");
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="inline-flex w-full items-center justify-center gap-3 rounded-full border border-line-strong bg-white/70 px-6 py-3 text-sm font-medium text-ink-soft transition hover:border-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:pointer-events-none disabled:opacity-60"
    >
      {loading ? (
        <Spinner />
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
          <path fill="#4285F4" d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.3-2.1 3.5-5.2 3.5-8.7Z" />
          <path fill="#34A853" d="M12 24c3.2 0 5.9-1.1 7.9-2.9l-3.9-3c-1.1.7-2.4 1.2-4 1.2-3.1 0-5.7-2.1-6.6-5H1.3v3.1A11.9 11.9 0 0 0 12 24Z" />
          <path fill="#FBBC05" d="M5.4 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4.1-3.1Z" />
          <path fill="#EA4335" d="M12 4.7c1.8 0 3 .8 3.7 1.4l3.3-3.2C17.9 1.1 15.2 0 12 0A11.9 11.9 0 0 0 1.3 6.6l4.1 3.1C6.3 6.8 8.9 4.7 12 4.7Z" />
        </svg>
      )}
      {loading ? "Redirecting to Google…" : label}
    </button>
  );
}
