import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createSalaryAdvanceAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewSalaryAdvancePage() {
  return (
    <AppShell active="Salary">
      <PageHeading
        title="Record Salary Advance"
        description="Add advance salary paid to an employee."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Advance Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSalaryAdvanceAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Employee Name" name="employeeName" required />
              <FormField label="Advance Date" name="advanceDate" required type="date" />
              <FormField label="Amount" name="amount" required type="number" />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/salary/advances">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Advance
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
