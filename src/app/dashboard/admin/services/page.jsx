import { RequireAuth } from "@/components/auth/guards";
import ServicesManager from "@/components/admin/services-manager";

export const metadata = {
  title: "Manage Services",
};

export default function AdminServicesPage() {
  return (
    <RequireAuth role="admin">
      <ServicesManager />
    </RequireAuth>
  );
}
