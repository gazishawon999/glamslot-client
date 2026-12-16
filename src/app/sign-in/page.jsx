import PagePlaceholder from "@/components/ui/page-placeholder";

export const metadata = {
  title: "Sign In",
};

export default function SignInPage() {
  return (
    <PagePlaceholder
      eyebrow="Sign in"
      title="Welcome back to GlamSlot."
      description="Secure sign-in with email/password and Google will be added during the authentication phase. No fake sign-in is active in this foundation build."
    />
  );
}
