import { Download, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getAccountTransactionsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function LedgerPage() {
  const transactions = await getAccountTransactionsForList();

  return (
    <AppShell active="Accounts">
      <PageHeading
        title="Account Ledger"
        description="Manual income, expense, transfer, and adjustment entries."
        action={{ label: "Transaction", icon: <Plus />, href: "/accounts/ledger/new" }}
      />
      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/accounts/ledger/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Ledger Entries</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Title</th>
                <th className="py-3 font-medium">Account</th>
                <th className="py-3 font-medium">Category</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {transactions.map((transaction) => (
                <tr key={transaction.id}>
                  <td className="py-4">{formatDate(transaction.transactionDate)}</td>
                  <td className="py-4 font-medium">{transaction.title}</td>
                  <td className="py-4">{transaction.account.name}</td>
                  <td className="py-4">{transaction.category?.name ?? "-"}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(transaction.type)}</Badge>
                  </td>
                  <td className="py-4">₹{money(transaction.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
