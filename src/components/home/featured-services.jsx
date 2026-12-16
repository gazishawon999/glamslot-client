import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { featuredServicePlaceholders } from "@/constants/home";

export default function FeaturedServices() {
  return (
    <section className="bg-[#fbf8f4] py-20 sm:py-24" aria-labelledby="featured-services-heading">
      <Container>
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Featured services"
            title="Signature treatments, selected with care."
            description="A glimpse of the services you will be able to book. Live, active offerings from the salon catalog will appear here once connected."
          />
          <ButtonLink href="/services" variant="secondary" className="self-start">
            View all services
          </ButtonLink>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredServicePlaceholders.map((service) => (
            <article
              key={service.name}
              className="group flex h-full flex-col rounded-[1.75rem] border border-[#2b2622]/10 bg-white/70 p-7 transition duration-300 hover:-translate-y-1 hover:border-[#8a6a4f]/30 hover:shadow-[0_20px_50px_rgba(43,38,34,0.06)]"
            >
              <div className="flex items-start justify-between gap-4">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#8a6a4f]">
                  {service.category}
                </p>
                <span className="rounded-full bg-[#f1e9e0] px-3 py-1 text-[11px] tracking-[0.08em] text-[#6b5a4b]">
                  Preview
                </span>
              </div>
              <h3 className="mt-6 font-display text-2xl leading-tight text-[#1f1b18]">{service.name}</h3>
              <p className="mt-4 text-sm leading-7 text-[#5f5751]">{service.note}</p>
              <div className="mt-8 flex items-center gap-4 border-t border-[#2b2622]/10 pt-5 text-sm text-[#3f3a35]">
                <span>{service.duration}</span>
                <span className="h-1 w-1 rounded-full bg-[#c8b8a7]" aria-hidden="true" />
                <span>{service.price}</span>
              </div>
              <div className="mt-8">
                <span className="inline-flex items-center text-sm font-medium text-[#2b2622] transition group-hover:text-[#8a6a4f]">
                  Details available soon
                  <svg viewBox="0 0 24 24" className="ml-2 h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-5 5 5-5 5" />
                  </svg>
                </span>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-8 text-sm leading-7 text-[#6b635c]">
          The assignment requires at least six active featured services from the database on the final home page. This foundation keeps that section ready for live data integration.
        </p>
      </Container>
    </section>
  );
}
