import { BarChart3 } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getProjectProfitabilityReport } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProfitabilityReportPage() {
  const rows = await getProjectProfitabilityReport();

  return (
    <AppShell active="Reports">
      <PageHeading
        title="Project Profitability"
        description="Compare invoiced value against vendor bills and expenses."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <BarChart3 className="size-4 text-teal-700" />
            Profitability Report
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[940px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Project</th>
                <th className="py-3 font-medium">Client</th>
                <th className="py-3 font-medium">Invoiced</th>
                <th className="py-3 font-medium">Collected</th>
                <th className="py-3 font-medium">Vendor Cost</th>
                <th className="py-3 font-medium">Expenses</th>
                <th className="py-3 font-medium">Profit</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row) => (
                <tr key={row.id}>
                  <td className="py-4 font-medium">{row.name}</td>
                  <td className="py-4">{row.client}</td>
                  <td className="py-4">₹{money(row.invoiced)}</td>
                  <td className="py-4">₹{money(row.collected)}</td>
                  <td className="py-4">₹{money(row.vendorCosts)}</td>
                  <td className="py-4">₹{money(row.expenses)}</td>
                  <td className="py-4 font-semibold">₹{money(row.profit)}</td>
                </tr>
              ))}
              {!rows.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={7}>
                    No project financial data yet.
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
