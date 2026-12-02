import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createGeneralReminderAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewGeneralReminderPage() {
  return (
    <AppShell active="Reminders">
      <PageHeading
        title="Create Reminder"
        description="Save expiry date, notification period, login link, username, and password if needed."
      />

      <form action={createGeneralReminderAction} className="grid gap-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Reminder Details</CardTitle></CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Category" name="categoryName" placeholder="Domain Expiry" required />
              <FormField label="Name" name="name" placeholder="example.com" required />
              <FormField label="Type" name="type" placeholder=".com domain, hosting, SSL" />
              <FormField label="Link" name="link" placeholder="https://provider.com/login" />
              <FormField label="Username" name="username" />
              <FormField label="Password" name="password" type="password" />
              <FormField label="Expiry Date" name="expiryDate" required type="date" />
              <FormField label="Notification Days Before" name="notificationDays" type="number" />
              <SelectField
                label="Notification Frequency"
                name="frequency"
                options={[
                  { label: "Once", value: "ONCE" },
                  { label: "Daily", value: "DAILY" },
                  { label: "Weekly", value: "WEEKLY" },
                  { label: "Monthly", value: "MONTHLY" },
                  { label: "Yearly", value: "YEARLY" },
                ]}
                required
              />
              <SelectField
                label="Status"
                name="isActive"
                options={[
                  { label: "Active", value: "true" },
                  { label: "Paused", value: "false" },
                ]}
                required
              />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/general-reminders">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Reminder
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
