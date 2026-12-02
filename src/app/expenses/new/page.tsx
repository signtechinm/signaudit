import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createExpenseAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectsForSelect } from "@/lib/queries";

export default async function NewExpensePage() {
  const projects = await getProjectsForSelect();

  return (
    <AppShell active="Expenses">
      <PageHeading
        title="Record Expense"
        description="Add office, project, vendor, or operational expenses."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Expense Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createExpenseAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Expense Title" name="title" required />
              <FormField label="Category" name="categoryName" />
              <SearchableSelect
                label="Project Name"
                name="projectName"
                options={[
                  { label: "No project", value: "" },
                  ...projects.map((project) => ({
                    label: `${project.name} (${project.projectNo}) - ${project.clientName}`,
                    value: project.name,
                  })),
                ]}
                placeholder="Search project"
              />
              <FormField
                label="Expense Date"
                name="expenseDate"
                required
                type="date"
              />
              <FormField label="Amount" name="amount" required type="number" />
              <SelectField
                label="Mode"
                name="mode"
                options={[
                  { label: "UPI", value: "UPI" },
                  { label: "Bank transfer", value: "BANK_TRANSFER" },
                  { label: "Cash", value: "CASH" },
                  { label: "Card", value: "CARD" },
                  { label: "Cheque", value: "CHEQUE" },
                  { label: "Gateway", value: "GATEWAY" },
                ]}
              />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/expenses">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Expense
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
