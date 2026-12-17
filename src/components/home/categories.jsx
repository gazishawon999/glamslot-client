import Container from "@/components/ui/container";
import SectionHeading from "@/components/ui/section-heading";
import { serviceCategories } from "@/constants/home";

export default function Categories() {
  return (
    <section className="bg-cream-section py-20 sm:py-24" aria-labelledby="categories-heading">
      <Container>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <SectionHeading
            eyebrow="Service categories"
            title="Every ritual, beautifully considered."
            description="From a fresh cut to a quiet facial, find the kind of care you need. Category browsing will connect to live services in the next feature phase."
          />
          <div className="grid gap-4 sm:grid-cols-2">
            {serviceCategories.map((category, index) => (
              <div
                key={category.name}
                className="rounded-[1.5rem] border border-line bg-cream p-6"
              >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-display text-2xl text-sand-num">0{index + 1}</span>
                  <span className="h-px flex-1 bg-line" aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-xl font-medium tracking-[-0.01em] text-ink">
                  {category.name}
                </h3>
                <p className="mt-3 text-sm leading-7 text-muted">{category.description}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
