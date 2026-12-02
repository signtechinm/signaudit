import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createClientAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewClientPage() {
  return (
    <AppShell active="Clients">
      <PageHeading
        title="Register Client"
        description="Add a lead or active client with contact ownership."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Client Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createClientAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Client Name" name="name" required />
              <FormField label="Company Name" name="companyName" />
              <FormField label="Contact Person" name="contactName" required />
              <FormField label="Phone" name="phone" required />
              <FormField label="Email" name="email" type="email" />
              <FormField label="Tax / GST Number" name="taxNumber" />
              <SelectField
                label="Client Type"
                name="type"
                options={[
                  { label: "Lead", value: "LEAD" },
                  { label: "One-time", value: "ONE_TIME" },
                  { label: "Subscription", value: "SUBSCRIPTION" },
                  { label: "Retainer", value: "RETAINER" },
                  { label: "Recurring", value: "RECURRING" },
                ]}
              />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Lead", value: "LEAD" },
                  { label: "Active", value: "ACTIVE" },
                  { label: "Inactive", value: "INACTIVE" },
                  { label: "Blocked", value: "BLOCKED" },
                ]}
              />
            </div>
            <TextareaField
              label="Notes"
              name="notes"
              placeholder="Important client context, requirements, or follow-up notes"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/clients">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Client
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
