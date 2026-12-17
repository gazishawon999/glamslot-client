import Image from "next/image";
import Container from "@/components/ui/container";

const SALON_IMAGE =
  "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1400&q=80";

export default function AuthCard({ eyebrow, title, description, children, footer }) {
  return (
    <Container className="py-10 sm:py-16 lg:py-24">
      <div className="mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-line bg-cream shadow-warm lg:grid-cols-2">
        <div className="relative hidden lg:block" aria-hidden="true">
          <Image
            src={SALON_IMAGE}
            alt=""
            fill
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/10 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-sand-hover">GlamSlot Studio</p>
            <p className="mt-3 font-display text-4xl leading-tight text-balance text-paper">
              Beauty, booked beautifully.
            </p>
            <p className="mt-3 max-w-xs text-sm leading-7 text-paper/85">
              Calm scheduling for cuts, color, skin, nails, and everything in between.
            </p>
          </div>
        </div>

        <div className="p-7 sm:p-10 lg:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.28em] text-accent">{eyebrow}</p>
          <h1 className="mt-4 font-display text-4xl leading-tight text-balance text-ink">{title}</h1>
          {description ? <p className="mt-4 text-sm leading-7 text-muted">{description}</p> : null}
          <div className="mt-8">{children}</div>
          {footer ? (
            <div className="mt-8 border-t border-line pt-6 text-center text-sm text-muted">{footer}</div>
          ) : null}
        </div>
      </div>
    </Container>
  );
}
