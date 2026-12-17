import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export default function PagePlaceholder({ eyebrow, title, description }) {
  return (
    <section aria-labelledby="page-placeholder-title" className="bg-paper">
      <Container className="py-20 sm:py-28">
        <div className="max-w-2xl">
          <div className="flex items-center gap-4">
            <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">{eyebrow}</p>
            <span className="h-px w-12 bg-accent/40" aria-hidden="true" />
          </div>
          <h1
            id="page-placeholder-title"
            className="mt-6 font-display text-4xl leading-tight text-balance text-ink sm:text-5xl"
          >
            {title}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-8 text-muted sm:text-lg">{description}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/" variant="secondary">
              Back to home
            </ButtonLink>
            <ButtonLink href="/services" variant="primary">
              Browse services
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
