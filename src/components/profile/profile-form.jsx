"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Container from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Spinner, inputClasses } from "@/components/auth/fields";
import { useAuth } from "@/components/providers/AuthProvider";
import { notify } from "@/lib/toast";
import { getMyProfile, updateMyProfile, uploadMyProfileImage } from "@/lib/profile-api";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const KIND_COPY = {
  customer: {
    eyebrow: "Customer dashboard",
    backHref: "/dashboard/customer",
    backLabel: "Back to dashboard",
  },
  admin: {
    eyebrow: "Admin dashboard",
    backHref: "/dashboard/admin",
    backLabel: "Back to dashboard",
  },
};

function validateFields({ name, phone }) {
  const errors = {};
  if (!name.trim()) errors.name = "Name is required.";
  else if (name.trim().length > 80) errors.name = "Name must be at most 80 characters.";

  const trimmedPhone = phone.trim();
  if (trimmedPhone.length > 20) {
    errors.phone = "Phone must be at most 20 characters.";
  } else if (trimmedPhone && !/^\+?[0-9\s\-()]*$/.test(trimmedPhone)) {
    errors.phone = "Phone contains invalid characters.";
  }

  return errors;
}

export default function ProfileForm({ kind = "customer" }) {
  const { refetch } = useAuth();
  const copy = KIND_COPY[kind] || KIND_COPY.customer;

  const [status, setStatus] = useState("loading");
  const [profile, setProfile] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [retryKey, setRetryKey] = useState(0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [initial, setInitial] = useState({ name: "", phone: null });
  const [imageFile, setImageFile] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState(null);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [phase, setPhase] = useState(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const dto = await getMyProfile();
        if (!cancelled) {
          setProfile(dto);
          setName(dto?.name ?? "");
          setPhone(dto?.phone ?? "");
          setInitial({ name: dto?.name ?? "", phone: dto?.phone ?? null });
          setStatus("success");
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(error);
          setStatus("error");
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [retryKey]);

  useEffect(
    () => () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    },
    [previewObjectUrl],
  );

  const submitting = phase !== null;
  const phoneValue = phone.trim() === "" ? null : phone.trim();
  const textDirty =
    status === "success" && (name.trim() !== initial.name || phoneValue !== initial.phone);
  const dirty = Boolean(imageFile) || textDirty;

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setPreviewObjectUrl(file ? URL.createObjectURL(file) : null);
    setImageFile(file);
    if (file && !ACCEPTED_TYPES.includes(file.type)) {
      setErrors((current) => ({ ...current, image: "Unsupported image type. Use JPEG, PNG, or WebP." }));
    } else if (file && file.size > MAX_IMAGE_BYTES) {
      setErrors((current) => ({ ...current, image: "Image is too large. Maximum size is 5 MB." }));
    } else if (errors.image) {
      setErrors((current) => ({ ...current, image: null }));
    }
  };

  const handleReset = () => {
    if (submitting) return;
    setName(initial.name);
    setPhone(initial.phone ?? "");
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setPreviewObjectUrl(null);
    setImageFile(null);
    setErrors({});
    setFormError(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting || !dirty) return;

    const nextErrors = validateFields({ name, phone });
    if (imageFile && !ACCEPTED_TYPES.includes(imageFile.type)) {
      nextErrors.image = "Unsupported image type. Use JPEG, PNG, or WebP.";
    } else if (imageFile && imageFile.size > MAX_IMAGE_BYTES) {
      nextErrors.image = "Image is too large. Maximum size is 5 MB.";
    }
    setErrors(nextErrors);
    setFormError(null);

    const firstInvalid = ["name", "phone", "image"].find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    let latest = profile;
    let imageSaved = false;

    try {
      if (imageFile) {
        setPhase("uploading");
        latest = (await uploadMyProfileImage(imageFile)) ?? latest;
        imageSaved = true;
      }

      if (textDirty) {
        setPhase("saving");
        const payload = {};
        if (name.trim() !== initial.name) payload.name = name.trim();
        if (phoneValue !== initial.phone) payload.phone = phoneValue;
        latest = (await updateMyProfile(payload)) ?? latest;
      }

      setProfile(latest);
      setInitial({ name: latest?.name ?? name.trim(), phone: latest?.phone ?? null });
      if (imageFile) {
        if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
        setPreviewObjectUrl(null);
        setImageFile(null);
      }
      await refetch();
      notify.success("Profile updated.");
    } catch (error) {
      if (imageSaved && latest) {
        setProfile(latest);
        setInitial({ name: latest.name ?? "", phone: latest.phone ?? null });
        if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
        setPreviewObjectUrl(null);
        setImageFile(null);
        await refetch();
        const text =
          "Profile image updated, but your other changes could not be saved. Please try again.";
        setFormError(text);
        notify.error(text);
      } else {
        const text = error?.message || "Profile could not be updated. Please try again.";
        setFormError(text);
        notify.error(text);
      }
    } finally {
      setPhase(null);
    }
  };

  if (status === "loading") {
    return (
      <Container className="py-14 sm:py-20">
        <div className="mx-auto max-w-3xl" aria-busy="true">
          <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
          <div className="mt-5 h-11 w-2/3 animate-pulse rounded-full bg-line" />
          <div className="mt-10 space-y-5 rounded-[2rem] border border-line bg-cream p-8">
            <div className="mx-auto h-28 w-28 animate-pulse rounded-full bg-sand-panel" />
            <div className="h-12 animate-pulse rounded-xl bg-line-faint" />
            <div className="h-12 animate-pulse rounded-xl bg-line-faint" />
          </div>
        </div>
      </Container>
    );
  }

  if (status === "error") {
    return (
      <Container className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">My profile</p>
          <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
            Profile could not be loaded.
          </h1>
          <p className="mt-5 text-base leading-8 text-muted">
            {loadError?.message || "Something went wrong while loading your profile. Please try again."}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => {
                setStatus("loading");
                setRetryKey((k) => k + 1);
              }}
            >
              Try again
            </Button>
            <ButtonLink href={copy.backHref} variant="ghost">
              {copy.backLabel}
            </ButtonLink>
          </div>
        </div>
      </Container>
    );
  }

  const previewSrc = previewObjectUrl || profile?.image || null;

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <Link
          href={copy.backHref}
          className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-5-5 5 5 5" />
          </svg>
          {copy.backLabel}
        </Link>

        <div className="mt-8 rounded-[2rem] border border-line bg-cream p-7 shadow-warm-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">{copy.eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink">My profile.</h1>
          <p className="mt-4 text-sm leading-7 text-muted">
            Update your name, phone, and profile photo. Your account email and role stay the same.
          </p>

          <form onSubmit={handleSubmit} noValidate className="mt-9">
            {formError ? (
              <div
                role="alert"
                className="mb-7 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error"
              >
                {formError}
              </div>
            ) : null}

            <div className="flex flex-col items-center gap-4">
              <div className="relative h-28 w-28 overflow-hidden rounded-full bg-sand shadow-warm-sm">
                {previewSrc ? (
                  <Image src={previewSrc} alt="Profile photo" fill sizes="112px" className="object-cover" priority />
                ) : (
                  <span aria-hidden="true" className="flex h-full items-center justify-center font-display text-4xl text-accent">
                    {(profile?.name || profile?.email || "G").charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <input
                id="image"
                name="image"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                aria-invalid={Boolean(errors.image)}
                aria-describedby={errors.image ? "image-error" : "image-hint"}
                className="peer sr-only"
              />
              <label
                htmlFor="image"
                className="inline-flex cursor-pointer items-center justify-center rounded-full border border-line-strong bg-paper px-5 py-2.5 text-sm font-medium text-ink-soft transition hover:border-accent peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
              >
                {imageFile ? "Change photo" : profile?.image ? "Replace photo" : "Upload photo"}
              </label>
              <p id="image-hint" className="max-w-xs text-center text-xs leading-5 text-faint">
                JPEG, PNG, or WebP — up to 5 MB.
              </p>
              {imageFile ? <p className="max-w-full truncate text-sm text-muted">{imageFile.name}</p> : null}
              {errors.image ? (
                <p id="image-error" role="alert" className="text-center text-sm text-error">
                  {errors.image}
                </p>
              ) : null}
            </div>

            <dl className="mt-10 grid gap-5 rounded-2xl border border-line bg-paper/70 p-6 text-sm sm:grid-cols-3">
              <div className="min-w-0">
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Email</dt>
                <dd className="mt-1.5 truncate text-ink">{profile?.email || "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Role</dt>
                <dd className="mt-1.5 capitalize text-ink">{profile?.role || "customer"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-faint">Account status</dt>
                <dd className="mt-1.5 text-ink">{profile?.isBlocked ? "Blocked" : "Active"}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-col gap-6">
              <Field label="Full name" htmlFor="name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder="Jane Smith…"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={inputClasses(Boolean(errors.name))}
                />
              </Field>

              <Field
                label="Phone (optional)"
                htmlFor="phone"
                error={errors.phone}
                hint="Leave blank to remove your phone number."
              >
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  inputMode="tel"
                  placeholder="+880 1700-000000…"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? "phone-error" : undefined}
                  className={inputClasses(Boolean(errors.phone))}
                />
              </Field>
            </div>

            <div className="mt-9 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={handleReset}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting || !dirty} className="min-w-44">
                {submitting ? (
                  <>
                    <Spinner /> {phase === "uploading" ? "Uploading image…" : "Saving profile…"}
                  </>
                ) : (
                  "Save changes"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Container>
  );
}
