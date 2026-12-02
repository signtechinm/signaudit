import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createEmployeeAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewEmployeePage() {
  return (
    <AppShell active="Salary">
      <PageHeading title="Add Employee" description="Create staff salary profile." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Employee Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createEmployeeAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Name" name="name" required />
              <FormField label="Role" name="role" />
              <FormField label="Phone" name="phone" />
              <FormField label="Email" name="email" type="email" />
              <FormField label="Joining Date" name="joiningDate" type="date" />
              <FormField label="Base Salary" name="baseSalary" required type="number" />
              <SelectField
                label="Salary Type"
                name="salaryType"
                options={[
                  { label: "Monthly", value: "MONTHLY" },
                  { label: "Daily", value: "DAILY" },
                  { label: "Hourly", value: "HOURLY" },
                  { label: "Contract", value: "CONTRACT" },
                ]}
              />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Active", value: "ACTIVE" },
                  { label: "Inactive", value: "INACTIVE" },
                  { label: "Left", value: "LEFT" },
                ]}
              />
              <FormField label="Bank Name" name="bankName" />
              <FormField label="Bank Account No" name="bankAccountNo" />
              <FormField label="IFSC" name="bankIfsc" />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/salary/employees">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Employee
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
