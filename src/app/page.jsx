import Hero from "@/components/home/hero";
import FeaturedServices from "@/components/home/featured-services";
import Categories from "@/components/home/categories";
import PromiseSection from "@/components/home/promise";

export default function Home() {
  return (
    <>
      <Hero />
      <FeaturedServices />
      <Categories />
      <PromiseSection />
    </>
  );
}
