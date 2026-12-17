import { Suspense } from "react";
import Container from "@/components/ui/container";
import BrowseServices from "@/components/services/browse-services";

export const metadata = {
  title: "Browse Services",
};

function BrowseFallback() {
  return (
    <section className="bg-paper" aria-busy="true">
      <Container className="py-14 sm:py-20">
        <div className="h-3 w-28 animate-pulse rounded-full bg-line" />
        <div className="mt-5 h-12 w-2/3 max-w-md animate-pulse rounded-full bg-line" />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="overflow-hidden rounded-[1.75rem] border border-line bg-cream">
              <div className="aspect-[4/3] animate-pulse bg-sand-panel" />
              <div className="space-y-3 p-6">
                <div className="h-3 w-24 animate-pulse rounded-full bg-line" />
                <div className="h-6 w-3/4 animate-pulse rounded-full bg-line" />
                <div className="h-4 w-full animate-pulse rounded-full bg-line-faint" />
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default function ServicesPage() {
  return (
    <Suspense fallback={<BrowseFallback />}>
      <BrowseServices />
    </Suspense>
  );
}
