"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { useAuth } from "@/components/providers/AuthProvider";
import { notify } from "@/lib/toast";
import { getAuthErrorMessage } from "@/lib/auth-errors";
import { validateEmail, validateName, validatePassword } from "@/lib/password-policy";
import { getSafeRedirect, resolvePostAuthRedirect } from "@/lib/redirect";
import { Button } from "@/components/ui/button";
import AuthCard from "./auth-card";
import GoogleButton from "./google-button";
import { Field, PasswordInput, Spinner, inputClasses } from "./fields";

export default function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refetch } = useAuth();

  const next = searchParams.get("next");
  const googleCallbackPath = getSafeRedirect(next, "/");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const clearError = (field) => {
    if (errors[field]) setErrors((current) => ({ ...current, [field]: null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validatePassword(password),
      confirmPassword: !confirmPassword
        ? "Please confirm your password."
        : confirmPassword !== password
          ? "Passwords do not match."
          : null,
    };
    setErrors(nextErrors);
    setFormError(null);

    if (Object.values(nextErrors).some(Boolean)) {
      const firstInvalid = ["name", "email", "password", "confirmPassword"].find(
        (field) => nextErrors[field],
      );
      if (firstInvalid) document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const { error } = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        const message = getAuthErrorMessage(
          error,
          "Registration failed. Please review your details and try again.",
        );
        setFormError(message);
        const code = error?.code || error?.error?.code || "";
        if (code.startsWith("USER_ALREADY_EXISTS")) {
          setErrors((current) => ({ ...current, email: message }));
        }
        return;
      }

      await refetch();
      const { data } = await authClient.getSession();
      const sessionUser = data?.user;

      if (sessionUser) {
        notify.success("Account created — welcome to GlamSlot.");
        router.push(resolvePostAuthRedirect({ next, role: sessionUser.role }));
      } else {
        notify.info("Account created. Please sign in to continue.");
        const safeNext = getSafeRedirect(next, null);
        router.push(safeNext ? `/sign-in?next=${encodeURIComponent(safeNext)}` : "/sign-in");
      }
      router.refresh();
    } catch {
      setFormError("Unable to reach the server. Please check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthCard
      eyebrow="Sign up"
      title="Create your GlamSlot account."
      description="Join GlamSlot to book salon services and manage your visits."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-accent underline-offset-4 hover:underline">
            Sign in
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
          <Field label="Full name" htmlFor="name" error={errors.name}>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Jane Smith"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                clearError("name");
              }}
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "name-error" : undefined}
              className={inputClasses(Boolean(errors.name))}
            />
          </Field>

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
                clearError("email");
              }}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={inputClasses(Boolean(errors.email))}
            />
          </Field>

          <Field
            label="Password"
            htmlFor="password"
            error={errors.password}
            hint="At least 6 characters, including one uppercase and one lowercase letter."
          >
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                clearError("password");
              }}
              error={errors.password}
              autoComplete="new-password"
              placeholder="Create a password…"
            />
          </Field>

          <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword}>
            <PasswordInput
              id="confirmPassword"
              name="confirmPassword"
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value);
                clearError("confirmPassword");
              }}
              error={errors.confirmPassword}
              autoComplete="new-password"
              placeholder="Repeat your password…"
            />
          </Field>
        </div>

        <Button type="submit" disabled={submitting} className="mt-7 w-full">
          {submitting ? (
            <>
              <Spinner /> Creating account…
            </>
          ) : (
            "Create Account"
          )}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-4" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs uppercase tracking-[0.2em] text-faint">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      <GoogleButton callbackPath={googleCallbackPath} label="Continue with Google" />
    </AuthCard>
  );
}
