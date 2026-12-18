import { RequireAuth } from "@/components/auth/guards";
import ProfileForm from "@/components/profile/profile-form";

export const metadata = {
  title: "My Profile",
};

export default function CustomerProfilePage() {
  return (
    <RequireAuth role="customer">
      <ProfileForm kind="customer" />
    </RequireAuth>
  );
}
