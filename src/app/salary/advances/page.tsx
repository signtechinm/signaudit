import { Plus } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getSalaryAdvancesForList } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SalaryAdvancesPage() {
  const advances = await getSalaryAdvancesForList();

  return (
    <AppShell active="Salary">
      <PageHeading
        title="Salary Advances"
        description="Track employee advance salary payments."
        action={{ label: "Advance", icon: <Plus />, href: "/salary/advances/new" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Advance Register</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Employee</th>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {advances.map((advance) => (
                <tr key={advance.id}>
                  <td className="py-4 font-medium">{advance.employee.name}</td>
                  <td className="py-4">{formatDate(advance.advanceDate)}</td>
                  <td className="py-4">₹{money(advance.amount)}</td>
                  <td className="py-4">{advance.notes ?? "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
