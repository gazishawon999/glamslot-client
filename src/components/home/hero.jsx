import Image from "next/image";
import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { experienceHighlights } from "@/constants/home";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-[#f7f3ee]">
      <div className="absolute inset-y-0 right-0 hidden w-[38%] bg-[#e8ddd1] lg:block" aria-hidden="true" />
      <Container className="grid items-end gap-12 py-16 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:py-24">
        <div className="relative z-10 max-w-2xl">
          <p className="mb-6 text-xs font-semibold uppercase tracking-[0.3em] text-[#8a6a4f]">
            The art of feeling beautiful
          </p>
          <h1 className="font-display text-5xl leading-[0.95] tracking-[-0.02em] text-[#1f1b18] sm:text-6xl lg:text-7xl">
            Your next
            <span className="block text-[#8a6a4f]">beautiful moment,</span>
            thoughtfully booked.
          </h1>
          <p className="mt-8 max-w-xl text-base leading-8 text-[#5f5751] sm:text-lg">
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

          <dl className="mt-14 grid gap-6 border-t border-[#2b2622]/10 pt-8 sm:grid-cols-3">
            {experienceHighlights.map((item) => (
              <div key={item.label}>
                <dt className="text-xs uppercase tracking-[0.2em] text-[#7a7169]">{item.label}</dt>
                <dd className="mt-2 text-sm font-medium text-[#2b2622]">{item.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-[#d9cdc0] shadow-[0_24px_80px_rgba(43,38,34,0.12)]">
            <Image
              src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80"
              alt="A serene salon interior with warm natural light and styling chairs"
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 45vw"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1f1b18]/25 via-transparent to-transparent" />
          </div>
          <div className="absolute -left-4 bottom-8 max-w-[16rem] rounded-3xl border border-[#f7f3ee]/70 bg-[#f7f3ee]/92 p-5 shadow-lg backdrop-blur sm:-left-8 lg:-left-10">
            <p className="font-display text-2xl text-[#1f1b18]">Unhurried care.</p>
            <p className="mt-2 text-sm leading-7 text-[#5f5751]">
              Appointments designed around your pace, not the clock.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}
