import { RequireAuth } from "@/components/auth/guards";
import ProfileForm from "@/components/profile/profile-form";

export const metadata = {
  title: "My Profile",
};

export default function AdminProfilePage() {
  return (
    <RequireAuth role="admin">
      <ProfileForm kind="admin" />
    </RequireAuth>
  );
}
