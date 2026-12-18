import { RequireAuth } from "@/components/auth/guards";
import TransactionsManager from "@/components/admin/transactions-manager";

export const metadata = {
  title: "Transactions",
};

export default function AdminTransactionsPage() {
  return (
    <RequireAuth role="admin">
      <TransactionsManager />
    </RequireAuth>
  );
}
