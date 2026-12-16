import PagePlaceholder from "@/components/ui/page-placeholder";

export const metadata = {
  title: "Browse Services",
};

export default function ServicesPage() {
  return (
    <PagePlaceholder
      eyebrow="Browse services"
      title="The service collection is coming next."
      description="This page is reserved for the live salon catalog with search, category filters, and price sorting. It will be connected to real service data in the next implementation phase."
    />
  );
}
