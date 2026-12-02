import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createVendorBillAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewVendorBillPage() {
  return (
    <AppShell active="Vendors">
      <PageHeading
        title="Add Vendor Bill"
        description="Record vendor payable amount against vendor/project."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Bill Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createVendorBillAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Vendor Name" name="vendorName" required />
              <FormField label="Project Name" name="projectName" />
              <FormField label="Bill Number" name="billNo" />
              <FormField label="Bill Date" name="billDate" required type="date" />
              <FormField label="Due Date" name="dueDate" type="date" />
              <FormField label="Amount" name="amount" required type="number" />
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
                Save Bill
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
