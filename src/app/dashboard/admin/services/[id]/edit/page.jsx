import { RequireAuth } from "@/components/auth/guards";
import ServiceForm from "@/components/admin/service-form";

export const metadata = {
  title: "Edit Service",
};

export default async function EditServicePage({ params }) {
  const { id } = await params;

  return (
    <RequireAuth role="admin">
      <ServiceForm mode="edit" serviceId={id} />
    </RequireAuth>
  );
}
