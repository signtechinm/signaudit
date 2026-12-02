import { Plus, Users } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getEmployeesForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function EmployeesPage() {
  const employees = await getEmployeesForList();

  return (
    <AppShell active="Salary">
      <PageHeading
        title="Employees"
        description="Staff records, salary structure, advances, and salary history."
        action={{ label: "Employee", icon: <Plus />, href: "/salary/employees/new" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="size-4 text-teal-700" />
            Employee Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Employee</th>
                <th className="py-3 font-medium">Role</th>
                <th className="py-3 font-medium">Salary Type</th>
                <th className="py-3 font-medium">Base Salary</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="py-4 font-medium">
                    <Link
                      className="hover:text-teal-700"
                      href={`/salary/employees/${employee.id}`}
                    >
                      {employee.name}
                    </Link>
                  </td>
                  <td className="py-4">{employee.role ?? "-"}</td>
                  <td className="py-4">{label(employee.salaryType)}</td>
                  <td className="py-4">₹{money(employee.baseSalary)}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(employee.status)}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
