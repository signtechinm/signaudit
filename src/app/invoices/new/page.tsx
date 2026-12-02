import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createInvoiceAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewInvoicePage() {
  return (
    <AppShell active="Invoices">
      <PageHeading
        title="Create Invoice"
        description="Generate a branded SignTech invoice with auto numbering."
      />

      <form action={createInvoiceAction} className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invoice Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Client Name" name="clientName" required />
              <FormField label="Project Name" name="projectName" />
              <FormField
                label="Invoice Date"
                name="invoiceDate"
                required
                type="date"
              />
              <FormField label="Due Date" name="dueDate" type="date" />
              <FormField label="Discount" name="discount" type="number" />
              <FormField label="Tax" name="tax" type="number" />
            </div>
            <TextareaField label="Notes" name="notes" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Line Items</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[0, 1, 2, 3].map((index) => (
              <div
                className="grid gap-3 rounded-md border p-3 md:grid-cols-[1fr_120px_140px]"
                key={index}
              >
                <FormField
                  label="Service"
                  name="itemDescription"
                  placeholder="Logo design, signboard, hosting"
                  required={index === 0}
                />
                <FormField
                  label="Qty"
                  name="itemQuantity"
                  required={index === 0}
                  type="number"
                />
                <FormField
                  label="Rate"
                  name="itemRate"
                  required={index === 0}
                  type="number"
                />
              </div>
            ))}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/invoices">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Invoice
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
