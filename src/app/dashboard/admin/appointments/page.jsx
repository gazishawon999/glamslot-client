import { RequireAuth } from "@/components/auth/guards";
import AppointmentsManager from "@/components/admin/appointments-manager";

export const metadata = {
  title: "Manage Appointments",
};

export default function AdminAppointmentsPage() {
  return (
    <RequireAuth role="admin">
      <AppointmentsManager />
    </RequireAuth>
  );
}
