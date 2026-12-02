import { WalletCards } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getSalaryReport } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SalaryReportPage() {
  const report = await getSalaryReport();

  return (
    <AppShell active="Reports">
      <PageHeading
        title="Salary Report"
        description="Salary payable, paid salary, and advance salary summary."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Salary Payable</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.payable)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Salary Paid</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.paid)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Advances</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.advanced)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <WalletCards className="size-4 text-teal-700" />
            Recent Salary Payments
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {report.payments.map((payment) => (
            <div className="rounded-md border p-3" key={payment.id}>
              <p className="font-medium">
                {payment.salaryRecord.employee.name} · ₹{money(payment.amount)}
              </p>
              <p className="text-sm text-muted-foreground">
                {payment.salaryRecord.salaryMonth}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
