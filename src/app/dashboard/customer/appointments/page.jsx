import { RequireAuth } from "@/components/auth/guards";
import MyAppointments from "@/components/appointments/my-appointments";

export const metadata = {
  title: "My Appointments",
};

export default function CustomerAppointmentsPage() {
  return (
    <RequireAuth role="customer">
      <MyAppointments />
    </RequireAuth>
  );
}
