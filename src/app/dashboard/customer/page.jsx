import { RequireAuth } from "@/components/auth/guards";
import DashboardShell from "@/components/auth/dashboard-shell";
import CustomerOverview from "@/components/dashboard/customer-overview";

export const metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return (
    <RequireAuth role="customer">
      <CustomerOverview />
      <DashboardShell kind="customer" />
    </RequireAuth>
  );
}
