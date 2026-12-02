import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createFollowUpAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewFollowUpPage() {
  return (
    <AppShell active="Follow-ups">
      <PageHeading
        title="Schedule Follow-up"
        description="Record the next client contact and responsible person."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Follow-up Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createFollowUpAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Client Name" name="clientName" required />
              <FormField label="Assigned To" name="assigneeName" />
              <FormField
                label="Schedule Date and Time"
                name="scheduledAt"
                required
                type="datetime-local"
              />
              <SelectField
                label="Type"
                name="type"
                options={[
                  { label: "Call", value: "CALL" },
                  { label: "WhatsApp", value: "WHATSAPP" },
                  { label: "Email", value: "EMAIL" },
                  { label: "Meeting", value: "MEETING" },
                  { label: "Visit", value: "VISIT" },
                ]}
              />
            </div>
            <TextareaField
              label="Notes"
              name="notes"
              placeholder="What should be discussed or confirmed?"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/follow-ups">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Follow-up
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
