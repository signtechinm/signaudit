import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createBusinessDocumentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewDocumentPage() {
  return (
    <AppShell active="Documents">
      <PageHeading
        title="Create Document"
        description="Prepare a branded SignTech quotation, proposal, work order, agreement, or letter."
      />

      <form action={createBusinessDocumentAction} className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Document Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <SelectField
                label="Type"
                name="type"
                options={[
                  { label: "Quotation", value: "QUOTATION" },
                  { label: "Proposal", value: "PROPOSAL" },
                  { label: "Work Order", value: "WORK_ORDER" },
                  { label: "Agreement", value: "AGREEMENT" },
                  { label: "Letter", value: "LETTER" },
                ]}
                required
              />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Draft", value: "DRAFT" },
                  { label: "Sent", value: "SENT" },
                  { label: "Accepted", value: "ACCEPTED" },
                  { label: "Rejected", value: "REJECTED" },
                  { label: "Expired", value: "EXPIRED" },
                  { label: "Cancelled", value: "CANCELLED" },
                ]}
                required
              />
              <FormField label="Client Name" name="clientName" required />
              <FormField label="Project Name" name="projectName" />
              <FormField label="Title" name="title" required />
              <FormField label="Subject" name="subject" />
              <FormField
                label="Document Date"
                name="documentDate"
                required
                type="date"
              />
              <FormField label="Valid Until" name="validUntil" type="date" />
              <FormField label="Discount" name="discount" type="number" />
              <FormField label="Tax" name="tax" type="number" />
            </div>
            <TextareaField label="Terms" name="terms" />
            <TextareaField label="Notes" name="notes" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Line Items</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[0, 1, 2, 3, 4].map((index) => (
              <div
                className="grid gap-3 rounded-md border p-3 md:grid-cols-[1fr_120px_140px]"
                key={index}
              >
                <FormField
                  label="Description"
                  name="documentItemDescription"
                  placeholder="Signboard, website, campaign, service item"
                  required={index === 0}
                />
                <FormField
                  label="Qty"
                  name="documentItemQuantity"
                  required={index === 0}
                  type="number"
                />
                <FormField
                  label="Rate"
                  name="documentItemRate"
                  required={index === 0}
                  type="number"
                />
              </div>
            ))}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/documents">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Document
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
