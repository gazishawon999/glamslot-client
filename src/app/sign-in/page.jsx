import { Suspense } from "react";
import { GuestOnly } from "@/components/auth/guards";
import SignInForm from "@/components/auth/sign-in-form";

export const metadata = {
  title: "Sign In",
};

function FormFallback() {
  return (
    <div className="mx-auto max-w-md px-4 py-24" aria-busy="true">
      <div className="rounded-[2rem] border border-line bg-white/60 p-10">
        <div className="h-4 w-24 animate-pulse rounded-full bg-line" />
        <div className="mt-6 h-10 w-3/4 animate-pulse rounded-full bg-line" />
        <div className="mt-8 h-12 animate-pulse rounded-xl bg-line" />
        <div className="mt-5 h-12 animate-pulse rounded-xl bg-line" />
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<FormFallback />}>
      <GuestOnly>
        <SignInForm />
      </GuestOnly>
    </Suspense>
  );
}
