import { RequireAuth } from "@/components/auth/guards";
import DashboardShell from "@/components/auth/dashboard-shell";

export const metadata = {
  title: "Customer Dashboard",
};

export default function CustomerDashboardPage() {
  return (
    <RequireAuth role="customer">
      <DashboardShell kind="customer" />
    </RequireAuth>
  );
}
