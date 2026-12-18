import { RequireAuth } from "@/components/auth/guards";
import AdminAppointmentDetail from "@/components/admin/admin-appointment-detail";

export const metadata = {
  title: "Appointment Details",
};

export default async function AdminAppointmentDetailPage({ params }) {
  const { id } = await params;

  return (
    <RequireAuth role="admin">
      <AdminAppointmentDetail id={id} />
    </RequireAuth>
  );
}
