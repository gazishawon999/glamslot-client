import { RequireAuth } from "@/components/auth/guards";
import DashboardShell from "@/components/auth/dashboard-shell";

export const metadata = {
  title: "Admin Dashboard",
};

export default function AdminDashboardPage() {
  return (
    <RequireAuth role="admin">
      <DashboardShell kind="admin" />
    </RequireAuth>
  );
}
