import { RoleRedirect } from "@/components/auth/guards";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardPage() {
  return <RoleRedirect />;
}
