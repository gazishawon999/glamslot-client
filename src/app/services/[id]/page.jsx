import { RequireAuth } from "@/components/auth/guards";
import ServiceDetails from "@/components/services/service-details";

export const metadata = {
  title: "Service Details",
};

export default async function ServiceDetailsPage({ params }) {
  const { id } = await params;

  return (
    <RequireAuth>
      <ServiceDetails id={id} />
    </RequireAuth>
  );
}
