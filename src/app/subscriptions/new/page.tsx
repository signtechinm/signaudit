import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createSubscriptionAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewSubscriptionPage() {
  return (
    <AppShell active="Subscriptions">
      <PageHeading
        title="Create Subscription"
        description="Add recurring service billing for a client."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Subscription Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSubscriptionAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Client Name" name="clientName" required />
              <FormField label="Plan Name" name="planName" />
              <FormField label="Service Name" name="serviceName" required />
              <FormField label="Amount" name="amount" required type="number" />
              <FormField label="Start Date" name="startDate" required type="date" />
              <FormField label="Renewal Date" name="renewalDate" required type="date" />
              <SelectField
                label="Frequency"
                name="frequency"
                options={[
                  { label: "Monthly", value: "MONTHLY" },
                  { label: "Quarterly", value: "QUARTERLY" },
                  { label: "Yearly", value: "YEARLY" },
                  { label: "Custom", value: "CUSTOM" },
                ]}
              />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Active", value: "ACTIVE" },
                  { label: "Paused", value: "PAUSED" },
                  { label: "Cancelled", value: "CANCELLED" },
                  { label: "Expired", value: "EXPIRED" },
                ]}
              />
              <SelectField
                label="Auto Invoice"
                name="autoInvoiceEnabled"
                options={[
                  { label: "Enabled", value: "true" },
                  { label: "Disabled", value: "false" },
                ]}
              />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/subscriptions">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Subscription
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
