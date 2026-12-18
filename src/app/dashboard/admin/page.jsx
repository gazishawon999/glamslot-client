import { RequireAuth } from "@/components/auth/guards";
import DashboardShell from "@/components/auth/dashboard-shell";
import AdminOverview from "@/components/dashboard/admin-overview";

export const metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <RequireAuth role="admin">
      <AdminOverview />
      <DashboardShell kind="admin" />
    </RequireAuth>
  );
}
