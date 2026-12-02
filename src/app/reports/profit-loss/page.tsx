import { Download, TrendingUp } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getProfitLossReport } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProfitLossPage() {
  const report = await getProfitLossReport();

  return (
    <AppShell active="Reports">
      <PageHeading
        title="Profit / Loss"
        description="Management profit view from collections, expenses, vendor payments, and manual ledger."
      />
      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/reports/profit-loss/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Revenue</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.revenue)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Cost</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.cost)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Profit</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.profit)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <TrendingUp className="size-4 text-teal-700" />
            Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2">
          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Manual Income</p>
            <p className="text-xl font-semibold">₹{money(report.manualIncome)}</p>
          </div>
          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Operating Expenses</p>
            <p className="text-xl font-semibold">
              ₹{money(report.operatingExpenses)}
            </p>
          </div>
          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Vendor Payments</p>
            <p className="text-xl font-semibold">
              ₹{money(report.vendorPayments)}
            </p>
          </div>
          <div className="rounded-md border p-4">
            <p className="text-sm text-muted-foreground">Manual Expenses</p>
            <p className="text-xl font-semibold">
              ₹{money(report.manualExpenses)}
            </p>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
