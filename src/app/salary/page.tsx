import { Plus, WalletCards } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getSalaryRecordsForList, getSalaryReport, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SalaryPage() {
  const [records, report] = await Promise.all([
    getSalaryRecordsForList(),
    getSalaryReport(),
  ]);

  return (
    <AppShell active="Salary">
      <PageHeading
        title="Salary"
        description="Monthly salary generation, payments, and staff finance."
        action={{ label: "Generate", icon: <Plus />, href: "/salary/generate" }}
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/salary/employees">Employees</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/salary/advances">Advances</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/reports/salary">Salary Report</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Payable</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(report.payable)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Paid</CardTitle>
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
            Salary Records
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Employee</th>
                <th className="py-3 font-medium">Month</th>
                <th className="py-3 font-medium">Net Payable</th>
                <th className="py-3 font-medium">Paid</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {records.map((record) => (
                <tr key={record.id}>
                  <td className="py-4 font-medium">
                    <Link className="hover:text-teal-700" href={`/salary/${record.id}`}>
                      {record.employee.name}
                    </Link>
                  </td>
                  <td className="py-4">{record.salaryMonth}</td>
                  <td className="py-4">₹{money(record.netPayable)}</td>
                  <td className="py-4">₹{money(record.paidAmount)}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(record.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!records.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={5}>
                    No salary records generated yet.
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
