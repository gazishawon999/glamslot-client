import { RequireAuth } from "@/components/auth/guards";
import UsersManager from "@/components/admin/users-manager";

export const metadata = {
  title: "Manage Users",
};

export default function AdminUsersPage() {
  return (
    <RequireAuth role="admin">
      <UsersManager />
    </RequireAuth>
  );
}
