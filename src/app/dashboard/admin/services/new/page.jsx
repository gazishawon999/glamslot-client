import { RequireAuth } from "@/components/auth/guards";
import ServiceForm from "@/components/admin/service-form";

export const metadata = {
  title: "Add Service",
};

export default function NewServicePage() {
  return (
    <RequireAuth role="admin">
      <ServiceForm mode="create" />
    </RequireAuth>
  );
}
