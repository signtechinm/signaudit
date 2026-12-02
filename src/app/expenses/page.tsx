import { Download, Plus, ReceiptText } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getExpensesForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ExpensesPage() {
  const expenses = await getExpensesForList();

  return (
    <AppShell active="Expenses">
      <PageHeading
        title="Expenses"
        description="Track business expenses and project costs."
        action={{ label: "Expense", icon: <Plus />, href: "/expenses/new" }}
      />
      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/expenses/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ReceiptText className="size-4 text-teal-700" />
            Expense Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Expense</th>
                <th className="py-3 font-medium">Category</th>
                <th className="py-3 font-medium">Project</th>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Mode</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {expenses.map((expense) => (
                <tr key={expense.id}>
                  <td className="py-4 font-medium">{expense.title}</td>
                  <td className="py-4">{expense.category?.name ?? "-"}</td>
                  <td className="py-4">{expense.project?.name ?? "-"}</td>
                  <td className="py-4">{formatDate(expense.expenseDate)}</td>
                  <td className="py-4">₹{money(expense.amount)}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(expense.mode)}</Badge>
                  </td>
                </tr>
              ))}
              {!expenses.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={6}>
                    No expenses recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
