import Container from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";

export default function PagePlaceholder({ eyebrow, title, description }) {
  return (
    <Container className="py-20 sm:py-28">
      <div className="max-w-2xl rounded-[2rem] border border-[#2b2622]/10 bg-white/60 p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.28em] text-[#8a6a4f]">{eyebrow}</p>
        <h1 className="mt-5 font-display text-4xl leading-tight text-[#1f1b18] sm:text-5xl">{title}</h1>
        <p className="mt-5 text-base leading-8 text-[#5f5751]">{description}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/" variant="secondary">Back to home</ButtonLink>
          <ButtonLink href="/services" variant="primary">Browse services</ButtonLink>
        </div>
      </div>
    </Container>
  );
}
