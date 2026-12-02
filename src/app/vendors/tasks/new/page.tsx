import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createVendorTaskAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewVendorTaskPage() {
  return (
    <AppShell active="Vendors">
      <PageHeading
        title="Assign Vendor Task"
        description="Track outsourced work linked to a vendor and project."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createVendorTaskAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Vendor Name" name="vendorName" required />
              <FormField label="Project Name" name="projectName" />
              <FormField label="Task Title" name="title" required />
              <FormField label="Due Date" name="dueDate" type="date" />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Pending", value: "PENDING" },
                  { label: "In progress", value: "IN_PROGRESS" },
                  { label: "Delivered", value: "DELIVERED" },
                  { label: "Cancelled", value: "CANCELLED" },
                ]}
              />
            </div>
            <TextareaField label="Description" name="description" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/vendors">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Task
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
