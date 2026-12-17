import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";

const steps = [
  {
    title: "Discover",
    text: "Browse treatments by name, category, and price when the live catalog is available.",
  },
  {
    title: "Reserve",
    text: "Choose a date and time that fits your day, with clear appointment details at every step.",
  },
  {
    title: "Arrive",
    text: "Walk in knowing your visit is confirmed and your time has been set aside for you.",
  },
];

export default function PromiseSection() {
  return (
    <section className="bg-ink py-20 text-paper sm:py-24">
      <Container className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-end">
        <div>
          <SectionHeading
            eyebrow="The GlamSlot experience"
            title="A calmer way to book beauty."
            description="We believe appointments should feel as considered as the service itself. GlamSlot is designed to make booking simple, transparent, and welcoming."
            tone="dark"
          />
          <p className="mt-8 max-w-xl text-base leading-8 text-cream-muted">
            From first browse to final confirmation, every step is built to feel effortless for
            customers and clear for salon teams.
          </p>
          <div className="mt-10">
            <ButtonLink href="/sign-up" variant="secondary" className="border-paper/30 text-paper hover:border-sand-hover hover:text-sand-hover">
              Begin with GlamSlot
            </ButtonLink>
          </div>
        </div>

        <div className="grid gap-px overflow-hidden rounded-[1.75rem] border border-paper/10 bg-paper/10 sm:grid-cols-3">
          {steps.map((step, index) => (
            <div key={step.title} className="bg-dark-panel p-7">
              <p className="text-xs uppercase tracking-[0.24em] text-sand-num">0{index + 1}</p>
              <h3 className="mt-8 font-display text-2xl text-paper">{step.title}</h3>
              <p className="mt-4 text-sm leading-7 text-cream-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
