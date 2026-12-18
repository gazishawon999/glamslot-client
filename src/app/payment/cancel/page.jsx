import { RequireAuth } from "@/components/auth/guards";
import PaymentCancel from "@/components/payment/payment-cancel";

export const metadata = {
  title: "Payment Cancelled",
};

export default function PaymentCancelPage() {
  return (
    <RequireAuth role="customer">
      <PaymentCancel />
    </RequireAuth>
  );
}
