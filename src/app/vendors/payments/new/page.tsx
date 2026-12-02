import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createVendorPaymentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewVendorPaymentPage() {
  return (
    <AppShell active="Vendors">
      <PageHeading
        title="Pay Vendor"
        description="Record vendor payment and update bill balance."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Payment Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createVendorPaymentAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Vendor Name" name="vendorName" required />
              <FormField label="Bill Number" name="billNo" />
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
                <Link href="/vendors">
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
