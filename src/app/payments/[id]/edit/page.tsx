import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updatePaymentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireRole } from "@/lib/auth";
import { getPaymentDetail, getProjectsForSelect } from "@/lib/queries";

type EditPaymentPageProps = {
  params: Promise<{ id: string }>;
};

const financeRoles = ["SUPER_ADMIN", "ADMIN", "ACCOUNTANT"] as const;

function dateInputValue(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function EditPaymentPage({ params }: EditPaymentPageProps) {
  await requireRole([...financeRoles]);
  const { id } = await params;
  const [payment, projects] = await Promise.all([
    getPaymentDetail(id),
    getProjectsForSelect(),
  ]);

  if (!payment) {
    notFound();
  }

  return (
    <AppShell active="Income">
      <PageHeading
        title={`Edit ${payment.receiptNo}`}
        description={`${payment.client.name} · payment correction`}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updatePaymentAction} className="grid gap-5">
            <input name="id" type="hidden" value={payment.id} />
            <div className="grid gap-4 md:grid-cols-2">
              <SearchableSelect
                defaultValue={payment.project?.id ?? ""}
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
                defaultValue={payment.invoice?.invoiceNo ?? ""}
                label="Invoice Number"
                name="invoiceNo"
              />
              <FormField
                defaultValue={dateInputValue(payment.paymentDate)}
                label="Payment Date"
                name="paymentDate"
                required
                type="date"
              />
              <FormField
                defaultValue={payment.amount.toString()}
                label="Amount"
                name="amount"
                required
                type="number"
              />
              <SelectField
                defaultValue={payment.mode}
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
              <FormField
                defaultValue={payment.transactionRef ?? ""}
                label="Transaction Reference"
                name="transactionRef"
              />
            </div>
            <TextareaField defaultValue={payment.notes ?? ""} label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/payments">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
