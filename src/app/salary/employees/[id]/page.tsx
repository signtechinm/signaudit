import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getEmployeeDetail, label } from "@/lib/queries";

type EmployeeDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EmployeeDetailPage({ params }: EmployeeDetailPageProps) {
  const { id } = await params;
  const employee = await getEmployeeDetail(id);

  if (!employee) {
    notFound();
  }

  return (
    <AppShell active="Salary">
      <PageHeading
        title={employee.name}
        description="Employee profile, salary history, and advances."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Employee Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Badge className="w-fit" variant="secondary">
            {label(employee.status)}
          </Badge>
          <DetailRow label="Role" value={employee.role} />
          <DetailRow label="Phone" value={employee.phone} />
          <DetailRow label="Email" value={employee.email} />
          <DetailRow label="Joining Date" value={formatDate(employee.joiningDate)} />
          <DetailRow label="Salary Type" value={label(employee.salaryType)} />
          <DetailRow label="Base Salary" value={`₹${money(employee.baseSalary)}`} />
          <DetailRow label="Salary Records" value={String(employee.salaryRecords.length)} />
          <DetailRow label="Advances" value={String(employee.advances.length)} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
