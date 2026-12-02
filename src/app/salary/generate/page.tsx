import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createSalaryRecordAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function GenerateSalaryPage() {
  return (
    <AppShell active="Salary">
      <PageHeading
        title="Generate Salary"
        description="Create or update a monthly salary record."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Salary Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSalaryRecordAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Employee Name" name="employeeName" required />
              <FormField label="Salary Month" name="salaryMonth" required placeholder="2026-07" />
              <FormField label="Base Salary" name="baseSalary" required type="number" />
              <FormField label="Allowances" name="allowances" type="number" />
              <FormField label="Deductions" name="deductions" type="number" />
              <FormField label="Advance Deduction" name="advance" type="number" />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/salary">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Generate
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
