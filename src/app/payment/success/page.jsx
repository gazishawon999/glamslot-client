import { Suspense } from "react";
import Container from "@/components/ui/container";
import { RequireAuth } from "@/components/auth/guards";
import PaymentSuccess from "@/components/payment/payment-success";

export const metadata = {
  title: "Payment Success",
};

function SuccessFallback() {
  return (
    <section className="bg-paper" aria-busy="true">
      <Container className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Payment result</p>
          <div className="mx-auto mt-8 h-8 w-8 animate-spin rounded-full border-2 border-line border-t-accent" aria-hidden="true" />
          <p className="mt-6 text-base text-muted">Confirming your payment…</p>
        </div>
      </Container>
    </section>
  );
}

export default function PaymentSuccessPage() {
  return (
    <RequireAuth role="customer">
      <Suspense fallback={<SuccessFallback />}>
        <PaymentSuccess />
      </Suspense>
    </RequireAuth>
  );
}
