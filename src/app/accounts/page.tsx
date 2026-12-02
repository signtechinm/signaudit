import { Landmark, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getAccountsDashboard, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const dashboard = await getAccountsDashboard();

  return (
    <AppShell active="Accounts">
      <PageHeading
        title="Accounts"
        description="Revenue, expenses, payables, cash/bank movement, and profit view."
        action={{ label: "Transaction", icon: <Plus />, href: "/accounts/ledger/new" }}
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/accounts/accounts/new">Add Account</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/accounts/ledger">Ledger</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/reports/profit-loss">Profit/Loss</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/reports/outstanding">Outstanding</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Collected", dashboard.revenueCollected],
          ["Outstanding", dashboard.outstanding],
          ["Expenses", dashboard.expenseTotal],
          ["Approx Profit", dashboard.approximateProfit],
        ].map(([labelText, value]) => (
          <Card key={labelText}>
            <CardHeader>
              <CardTitle className="text-sm">{labelText}</CardTitle>
            </CardHeader>
            <CardContent className="text-2xl font-semibold">
              ₹{money(value)}
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Landmark className="size-4 text-teal-700" />
              Cash / Bank Accounts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.accountSummaries.map((account) => (
              <div
                className="flex items-center justify-between rounded-md border p-3"
                key={account.id}
              >
                <div>
                  <p className="font-medium">{account.name}</p>
                  <p className="text-sm text-muted-foreground">{account.type}</p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{money(account.balance)}</p>
                  <Badge variant="secondary">
                    {account.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            ))}
            {!dashboard.accountSummaries.length ? (
              <p className="text-sm text-muted-foreground">
                No cash/bank accounts added yet.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Manual Ledger</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {dashboard.manualTransactions.map((transaction) => (
              <div
                className="flex items-center justify-between rounded-md border p-3"
                key={transaction.id}
              >
                <div>
                  <p className="font-medium">{transaction.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatDate(transaction.transactionDate)} ·{" "}
                    {transaction.account.name}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">₹{money(transaction.amount)}</p>
                  <Badge variant="secondary">{label(transaction.type)}</Badge>
                </div>
              </div>
            ))}
            {!dashboard.manualTransactions.length ? (
              <p className="text-sm text-muted-foreground">
                No manual account transactions added yet.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
