"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/auth/fields";
import { notify } from "@/lib/toast";
import { ApiError } from "@/lib/api";
import { createCheckoutSession } from "@/lib/payments-api";

export default function PayNowButton({ appointmentId, className = "" }) {
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const data = await createCheckoutSession(appointmentId);
      const url = data?.url;
      if (!url || typeof url !== "string") {
        notify.error("Checkout could not be started. Please try again.");
        setBusy(false);
        return;
      }
      window.location.assign(url);
    } catch (error) {
      if (error instanceof ApiError && error.status === 409) {
        notify.error(
          "This appointment is no longer payable — its status may have just changed. Please refresh and try again.",
        );
      } else {
        notify.error(error?.message || "Checkout could not be started. Please try again.");
      }
      setBusy(false);
    }
  };

  return (
    <Button type="button" onClick={handleClick} disabled={busy} className={className}>
      {busy ? (
        <>
          <Spinner /> Redirecting…
        </>
      ) : (
        "Pay now"
      )}
    </Button>
  );
}
