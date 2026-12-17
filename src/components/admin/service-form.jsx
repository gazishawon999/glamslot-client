"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Container from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Field, Spinner, inputClasses } from "@/components/auth/fields";
import { notify } from "@/lib/toast";
import {
  createService,
  getService,
  getServiceCategories,
  updateService,
  uploadServiceImage,
} from "@/lib/services-api";

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const FIELD_ORDER = ["name", "category", "description", "price", "durationMinutes", "image", "status"];

function validateValues({ name, category, description, price, durationMinutes, imageFile, hasExistingImage }) {
  const errors = {};
  if (!name.trim()) errors.name = "Service name is required.";
  else if (name.trim().length < 2) errors.name = "Service name must be at least 2 characters.";
  else if (name.trim().length > 80) errors.name = "Service name must be at most 80 characters.";

  if (!category.trim()) errors.category = "Category is required.";
  else if (category.trim().length > 60) errors.category = "Category must be at most 60 characters.";

  if (!description.trim()) errors.description = "Description is required.";
  else if (description.trim().length < 10) errors.description = "Description must be at least 10 characters.";
  else if (description.trim().length > 2000) errors.description = "Description must be at most 2000 characters.";

  const priceNumber = Number(price);
  if (price === "" || !Number.isFinite(priceNumber)) errors.price = "Price must be a number.";
  else if (priceNumber <= 0) errors.price = "Price must be greater than zero.";

  const durationNumber = Number(durationMinutes);
  if (durationMinutes === "" || !Number.isInteger(durationNumber)) {
    errors.durationMinutes = "Duration must be a whole number of minutes.";
  } else if (durationNumber < 1) {
    errors.durationMinutes = "Duration must be at least 1 minute.";
  } else if (durationNumber > 1440) {
    errors.durationMinutes = "Duration must not exceed 1440 minutes.";
  }

  if (!imageFile && !hasExistingImage) errors.image = "A service image is required.";
  if (imageFile && !ACCEPTED_TYPES.includes(imageFile.type)) {
    errors.image = "Unsupported image type. Use JPEG, PNG, or WebP.";
  }

  return errors;
}

export default function ServiceForm({ mode = "create", serviceId = null }) {
  const router = useRouter();
  const isEdit = mode === "edit";

  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [durationMinutes, setDurationMinutes] = useState("");
  const [status, setStatus] = useState("active");
  const [imageFile, setImageFile] = useState(null);
  const [previewObjectUrl, setPreviewObjectUrl] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const [categorySuggestions, setCategorySuggestions] = useState([]);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [loadingService, setLoadingService] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [phase, setPhase] = useState(null);

  useEffect(() => {
    let cancelled = false;
    getServiceCategories()
      .then((cats) => {
        if (!cancelled) setCategorySuggestions(cats.map((c) => c.name));
      })
      .catch(() => {
        if (!cancelled) setCategorySuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!isEdit || !serviceId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const service = await getService(serviceId);
        if (cancelled || !service) return;
        setName(service.name ?? "");
        setCategory(service.category ?? "");
        setDescription(service.description ?? "");
        setPrice(String(service.price ?? ""));
        setDurationMinutes(String(service.durationMinutes ?? ""));
        setStatus(service.status ?? "active");
        setExistingImageUrl(service.imageUrl ?? null);
        setLoadingService(false);
      } catch (error) {
        if (!cancelled) {
          setFormError(error?.message || "This service could not be loaded.");
          setLoadingService(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [isEdit, serviceId]);

  useEffect(
    () => () => {
      if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    },
    [previewObjectUrl],
  );

  const previewSrc = previewObjectUrl || existingImageUrl;

  const handleImageChange = (event) => {
    const file = event.target.files?.[0] ?? null;
    if (previewObjectUrl) URL.revokeObjectURL(previewObjectUrl);
    setPreviewObjectUrl(file ? URL.createObjectURL(file) : null);
    setImageFile(file);
    if (errors.image) setErrors((current) => ({ ...current, image: null }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    const nextErrors = validateValues({
      name,
      category,
      description,
      price,
      durationMinutes,
      imageFile,
      hasExistingImage: Boolean(existingImageUrl),
    });
    setErrors(nextErrors);
    setFormError(null);

    const firstInvalid = FIELD_ORDER.find((field) => nextErrors[field]);
    if (firstInvalid) {
      document.getElementById(firstInvalid)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      let imageUrl = existingImageUrl;
      if (imageFile) {
        setPhase("upload");
        imageUrl = await uploadServiceImage(imageFile);
      }

      const payload = {
        name: name.trim(),
        category: category.trim(),
        description: description.trim(),
        price: Number(price),
        durationMinutes: Number(durationMinutes),
        status,
        ...(imageUrl ? { imageUrl } : {}),
      };

      if (isEdit) {
        await updateService(serviceId, payload);
        notify.success("Service updated.");
      } else {
        await createService(payload);
        notify.success("Service created.");
      }

      router.push("/dashboard/admin/services");
      router.refresh();
    } catch (error) {
      const message = error?.message || "The service could not be saved. Please try again.";
      setFormError(message);
      notify.error(message);
      setSubmitting(false);
      setPhase(null);
    }
  };

  if (loadingService) {
    return (
      <Container className="py-16 sm:py-24">
        <div className="mx-auto max-w-3xl" aria-busy="true">
          <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
          <div className="mt-5 h-11 w-2/3 animate-pulse rounded-full bg-line" />
          <div className="mt-10 space-y-5 rounded-[2rem] border border-line bg-cream p-8">
            <div className="h-12 animate-pulse rounded-xl bg-line-faint" />
            <div className="h-12 animate-pulse rounded-xl bg-line-faint" />
            <div className="h-32 animate-pulse rounded-xl bg-line-faint" />
          </div>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-14 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/dashboard/admin/services"
          className="inline-flex items-center gap-2 rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m6-5-5 5 5 5" />
          </svg>
          Back to services
        </Link>

        <div className="mt-8 rounded-[2rem] border border-line bg-cream p-7 shadow-warm-sm sm:p-10">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">
            {isEdit ? "Edit service" : "New service"}
          </p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink">
            {isEdit ? "Update this service." : "Add a new service."}
          </h1>

          <form onSubmit={handleSubmit} noValidate className="mt-9">
            {formError ? (
              <div
                role="alert"
                className="mb-7 rounded-xl border border-error/30 bg-error/5 px-4 py-3 text-sm text-error"
              >
                {formError}
              </div>
            ) : null}

            <div className="flex flex-col gap-6">
              <Field label="Service name" htmlFor="name" error={errors.name}>
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="off"
                  placeholder="Signature Blowout…"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  aria-invalid={Boolean(errors.name)}
                  aria-describedby={errors.name ? "name-error" : undefined}
                  className={inputClasses(Boolean(errors.name))}
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Category" htmlFor="category" error={errors.category}>
                  <input
                    id="category"
                    name="category"
                    type="text"
                    autoComplete="off"
                    placeholder="Hair Styling…"
                    list="service-category-suggestions"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                    aria-invalid={Boolean(errors.category)}
                    aria-describedby={errors.category ? "category-error" : undefined}
                    className={inputClasses(Boolean(errors.category))}
                  />
                  <datalist id="service-category-suggestions">
                    {categorySuggestions.map((suggestion) => (
                      <option key={suggestion} value={suggestion} />
                    ))}
                  </datalist>
                </Field>

                <Field label="Status" htmlFor="status" error={errors.status}>
                  <select
                    id="status"
                    name="status"
                    value={status}
                    onChange={(event) => setStatus(event.target.value)}
                    className={inputClasses(Boolean(errors.status))}
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </Field>
              </div>

              <Field
                label="Description"
                htmlFor="description"
                error={errors.description}
                hint="At least 10 characters. Shown on service cards and the details page."
              >
                <textarea
                  id="description"
                  name="description"
                  rows="5"
                  placeholder="Describe the treatment, what is included, and who it suits…"
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  aria-invalid={Boolean(errors.description)}
                  aria-describedby={errors.description ? "description-error" : undefined}
                  className={`${inputClasses(Boolean(errors.description))} resize-y`}
                />
              </Field>

              <div className="grid gap-6 sm:grid-cols-2">
                <Field label="Price (BDT)" htmlFor="price" error={errors.price}>
                  <input
                    id="price"
                    name="price"
                    type="number"
                    inputMode="decimal"
                    min="0"
                    step="0.01"
                    placeholder="1200…"
                    value={price}
                    onChange={(event) => setPrice(event.target.value)}
                    aria-invalid={Boolean(errors.price)}
                    aria-describedby={errors.price ? "price-error" : undefined}
                    className={inputClasses(Boolean(errors.price))}
                  />
                </Field>

                <Field label="Duration (minutes)" htmlFor="durationMinutes" error={errors.durationMinutes}>
                  <input
                    id="durationMinutes"
                    name="durationMinutes"
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="1440"
                    step="1"
                    placeholder="45…"
                    value={durationMinutes}
                    onChange={(event) => setDurationMinutes(event.target.value)}
                    aria-invalid={Boolean(errors.durationMinutes)}
                    aria-describedby={errors.durationMinutes ? "durationMinutes-error" : undefined}
                    className={inputClasses(Boolean(errors.durationMinutes))}
                  />
                </Field>
              </div>

              <Field
                label="Service image"
                htmlFor="image"
                error={errors.image}
                hint={
                  isEdit
                    ? "JPEG, PNG, or WebP. Uploading a new image replaces the current one."
                    : "JPEG, PNG, or WebP. A salon photo works best."
                }
              >
                <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-line-strong bg-paper/60 p-4 sm:flex-row sm:items-center">
                  {previewSrc ? (
                    <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl sm:w-52">
                      <Image
                        src={previewSrc}
                        alt={imageFile ? "Selected service image preview" : "Current service image"}
                        fill
                        sizes="208px"
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex h-36 w-full shrink-0 items-center justify-center rounded-xl bg-sand-panel text-xs font-semibold uppercase tracking-[0.2em] text-muted sm:w-52">
                      No image yet
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <input
                      id="image"
                      name="image"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleImageChange}
                      aria-invalid={Boolean(errors.image)}
                      aria-describedby={errors.image ? "image-error" : undefined}
                      className="peer sr-only"
                    />
                    <label
                      htmlFor="image"
                      className="inline-flex cursor-pointer items-center justify-center rounded-full border border-line-strong bg-cream px-5 py-2.5 text-sm font-medium text-ink-soft transition hover:border-accent peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-accent"
                    >
                      {imageFile ? "Change image" : isEdit ? "Replace image" : "Choose image"}
                    </label>
                    {imageFile ? (
                      <p className="mt-3 truncate text-sm text-muted">{imageFile.name}</p>
                    ) : null}
                  </div>
                </div>
              </Field>
            </div>

            <div className="mt-9 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="secondary"
                disabled={submitting}
                onClick={() => router.push("/dashboard/admin/services")}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={submitting} className="min-w-44">
                {submitting ? (
                  <>
                    <Spinner /> {phase === "upload" ? "Uploading image…" : "Saving service…"}
                  </>
                ) : isEdit ? (
                  "Save changes"
                ) : (
                  "Create service"
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </Container>
  );
}
