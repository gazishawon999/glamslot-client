import Image from "next/image";
import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { experienceHighlights } from "@/constants/home";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-paper">
      <div className="absolute inset-y-0 right-0 hidden w-[38%] bg-sand-panel lg:block" aria-hidden="true" />
      <Container className="grid items-end gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-accent">
            The art of feeling beautiful
          </p>
          <h1 className="font-display text-5xl leading-[0.95] tracking-[-0.02em] text-balance text-ink sm:text-6xl lg:text-7xl">
            Your next
            <span className="block text-accent">beautiful moment,</span>
            thoughtfully booked.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-8 text-muted sm:text-lg">
            GlamSlot brings calm to salon scheduling. Explore curated treatments, choose a time
            that suits you, and step into a space made for care.
          </p>
          <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
            <ButtonLink href="/services" variant="primary">
              Explore Services
            </ButtonLink>
            <ButtonLink href="/sign-up" variant="secondary">
              Create an account
            </ButtonLink>
          </div>

          <dl className="mt-14 grid gap-6 border-t border-line pt-8 sm:grid-cols-3">
            {experienceHighlights.map((item) => (
              <div key={item.label}>
                <dt className="text-xs uppercase tracking-[0.2em] text-taupe">{item.label}</dt>
                <dd className="mt-2 text-sm font-medium text-ink-soft">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] bg-sand shadow-warm sm:aspect-[16/10] lg:aspect-[4/5] lg:max-h-[640px]">
            <Image
              src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80"
              alt="A serene salon interior with warm natural light and styling chairs"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent" />
          </div>
          <div className="absolute -left-4 bottom-8 max-w-[16rem] rounded-3xl border border-paper/70 bg-paper/92 p-5 shadow-warm-sm backdrop-blur sm:-left-8 lg:-left-10">
            <p className="font-display text-2xl text-ink">Unhurried care.</p>
            <p className="mt-2 text-sm leading-7 text-muted">
              Appointments designed around your pace, not the clock.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
