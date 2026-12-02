import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createPaymentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { nextInvoiceNumber } from "@/lib/billing";
import { getProjectsForSelect } from "@/lib/queries";

const financeRoles = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"] as const;

export default async function NewPaymentPage() {
  await requireRole([...financeRoles]);
  const [projects, invoiceNo] = await Promise.all([
    getProjectsForSelect(),
    nextInvoiceNumber(),
  ]);

  return (
    <AppShell active="Income">
      <PageHeading
        title="Record Payment"
        description="Enter client collection and connect it to an invoice."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createPaymentAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <SearchableSelect
                label="Project Name"
                name="projectId"
                options={projects.map((project) => ({
                  label: `${project.name} (${project.projectNo}) - ${project.clientName}`,
                  value: project.id,
                }))}
                placeholder="Search project"
                required
              />
              <FormField
                defaultValue={invoiceNo}
                label="Invoice Number"
                name="invoiceNo"
                readOnly
                required
              />
              <FormField
                label="Payment Date"
                name="paymentDate"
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
              <FormField label="Transaction Reference" name="transactionRef" />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/payments">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Payment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
