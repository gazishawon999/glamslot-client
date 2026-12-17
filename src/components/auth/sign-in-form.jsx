"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AuthProvider";
import { notify } from "@/lib/toast";
import { apiFetch } from "@/lib/api";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { validateEmail } from "@/lib/password-policy";
import { getSafeRedirect, resolvePostAuthRedirect } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import AuthCard from "./auth-card";
import GoogleButton from "./google-button";
import { Field, PasswordInput, Spinner, inputClasses } from "./fields";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refetch, signOut } = useAuth();

  const next = searchParams.get("next");
  const googleCallbackPath = getSafeRedirect(next, "/");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {
      email: validateEmail(email),
      password: password ? null : "Password is required.",
    };
    setErrors(nextErrors);
    setFormError(null);

    if (nextErrors.email || nextErrors.password) {
      document.getElementById(nextErrors.email ? "email" : "password")?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (error) {
        setFormError(getAuthErrorMessage(error, "Invalid email or password. Please try again."));
        return;
      }

      await refetch();
      const { data } = await authClient.getSession();
      const sessionUser = data?.user;

      if (!sessionUser) {
        setFormError("Sign-in could not be verified. Please try again.");
        return;
      }

      try {
        await apiFetch("/auth-test/me");
      } catch (apiError) {
        if (apiError?.status === 403) {
          await signOut();
          setFormError("This account has been blocked. Please contact the salon for help.");
          return;
        }
        if (apiError?.status === 401) {
          await signOut();
          setFormError("Your session has expired. Please sign in again.");
          return;
        }
      }

      notify.success("Welcome back to GlamSlot.");
      router.push(resolvePostAuthRedirect({ next, role: sessionUser.role }));
      router.refresh();
    } catch {
      setFormError("Unable to reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Sign in"
      title="Welcome back to GlamSlot."
      description="Sign in with your email and password, or continue with Google."
      footer={
        <>
          New to GlamSlot?{" "}
          <Link href="/sign-up" className="font-medium text-accent underline-offset-4 hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        {formError ? (
          <div role="alert" className="mb-6 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error">
            {formError}
          </div>
        ) : null}

        <div className="flex flex-col gap-5">
          <Field label="Email address" htmlFor="email" error={errors.email}>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              spellCheck={false}
              inputMode="email"
              placeholder="you@example.com…"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (errors.email) setErrors((current) => ({ ...current, email: null }));
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClasses(Boolean(errors.email))}
            />
          </Field>

          <Field label="Password" htmlFor="password" error={errors.password}>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                if (errors.password) setErrors((current) => ({ ...current, password: null }));
              }}
              error={errors.password}
              autoComplete="current-password"
            />
          </Field>
        </div>

        <Button type="submit" disabled={submitting} className="mt-7 w-full">
          {submitting ? (
            <>
              <Spinner /> Signing in…
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs uppercase tracking-[0.2em] text-faint">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <GoogleButton callbackPath={googleCallbackPath} />
    </AuthCard>
  );
}
