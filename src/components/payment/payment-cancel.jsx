import Link from "next/link";
import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export default function PaymentCancel() {
  return (
    <section className="bg-paper">
      <Container className="py-20 sm:py-28">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">Payment result</p>
          <h1 className="mt-5 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl">
            Checkout cancelled.
          </h1>
          <p className="mt-5 text-base leading-8 text-muted">
            No payment was taken. Your appointment remains booked and unpaid — you can pay any time from
            My Appointments while it is confirmed.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/dashboard/customer/appointments" variant="primary">
              View my appointments
            </ButtonLink>
            <Link
              href="/services"
              className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-line-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              Browse services
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
