import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createSubscriptionPlanAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewSubscriptionPlanPage() {
  return (
    <AppShell active="Subscriptions">
      <PageHeading
        title="Create Subscription Plan"
        description="Define reusable pricing for recurring services."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Plan Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createSubscriptionPlanAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Plan Name" name="name" required />
              <FormField label="Amount" name="amount" required type="number" />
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
                name="isActive"
                options={[
                  { label: "Active", value: "true" },
                  { label: "Inactive", value: "false" },
                ]}
              />
            </div>
            <TextareaField label="Description" name="description" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/subscriptions/plans">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Plan
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
