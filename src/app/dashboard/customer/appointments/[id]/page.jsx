import { RequireAuth } from "@/components/auth/guards";
import AppointmentDetail from "@/components/appointments/appointment-detail";

export const metadata = {
  title: "Appointment Details",
};

export default async function CustomerAppointmentDetailPage({ params }) {
  const { id } = await params;

  return (
    <RequireAuth role="customer">
      <AppointmentDetail id={id} />
    </RequireAuth>
  );
}
