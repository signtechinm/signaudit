import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createVendorAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewVendorPage() {
  return (
    <AppShell active="Vendors">
      <PageHeading
        title="Register Vendor"
        description="Add partner companies and outsourced service providers."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createVendorAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Vendor Name" name="name" required />
              <FormField label="Contact Person" name="contactName" />
              <FormField label="Phone" name="phone" />
              <FormField label="Email" name="email" type="email" />
              <FormField label="Service Type" name="serviceType" />
              <FormField label="Payment Terms" name="paymentTerms" />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Active", value: "ACTIVE" },
                  { label: "Inactive", value: "INACTIVE" },
                  { label: "Blocked", value: "BLOCKED" },
                ]}
              />
            </div>
            <TextareaField label="Remarks" name="remarks" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/vendors">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Vendor
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
