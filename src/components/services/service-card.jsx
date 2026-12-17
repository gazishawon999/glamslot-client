import Image from "next/image";
import Link from "next/link";
import { formatDuration, formatPrice } from "@/lib/services-api";

export default function ServiceCard({ service, showStatus = false }) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-cream shadow-warm-sm transition-shadow duration-300 hover:shadow-warm">
      <Link
        href={`/services/${service.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent"
        aria-label={`View details for ${service.name}`}
      >
        <Image
          src={service.imageUrl}
          alt=""
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transform-none"
        />
        {showStatus ? (
          <span
            className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] ${
              service.status === "active" ? "bg-paper/92 text-accent-deep" : "bg-ink/85 text-paper"
            }`}
          >
            {service.status}
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-accent">{service.category}</p>
        <h3 className="mt-3 font-display text-2xl leading-tight text-balance text-ink">
          <Link
            href={`/services/${service.id}`}
            className="rounded transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {service.name}
          </Link>
        </h3>
        <p className="mt-3 line-clamp-2 text-sm leading-7 text-muted">{service.description}</p>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-line pt-4">
          <p className="text-base font-semibold tabular-nums text-ink">{formatPrice(service.price)}</p>
          <p className="text-sm tabular-nums text-muted">{formatDuration(service.durationMinutes)}</p>
        </div>

        <Link
          href={`/services/${service.id}`}
          className="mt-5 inline-flex items-center gap-2 self-start rounded-full text-sm font-medium text-ink-soft transition-colors hover:text-accent-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        >
          View details
          <svg
            viewBox="0 0 24 24"
            className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 motion-reduce:transform-none"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
          </svg>
        </Link>
      </div>
    </article>
  );
}
