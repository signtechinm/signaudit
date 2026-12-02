import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createTaskAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectsForSelect } from "@/lib/queries";

export default async function NewTaskPage() {
  const projects = await getProjectsForSelect();

  return (
    <AppShell active="Tasks">
      <PageHeading
        title="Create Task"
        description="Assign project work and track responsibility."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createTaskAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Task Title" name="title" required />
              <SearchableSelect
                label="Project Name"
                name="projectId"
                options={projects.map((project) => ({
                  label: `${project.name} (${project.projectNo}) - ${project.clientName}`,
                  value: project.id,
                }))}
                placeholder="Search project"
                required
              />
              <FormField label="Assigned To" name="assigneeName" />
              <FormField label="Due Date" name="dueDate" type="date" />
              <SelectField
                label="Priority"
                name="priority"
                options={[
                  { label: "Normal", value: "NORMAL" },
                  { label: "Low", value: "LOW" },
                  { label: "High", value: "HIGH" },
                  { label: "Urgent", value: "URGENT" },
                ]}
              />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Pending", value: "PENDING" },
                  { label: "In progress", value: "IN_PROGRESS" },
                  { label: "Waiting", value: "WAITING" },
                  { label: "Completed", value: "COMPLETED" },
                  { label: "Cancelled", value: "CANCELLED" },
                ]}
              />
            </div>
            <TextareaField
              label="Description"
              name="description"
              placeholder="Task details, internal instructions, or completion requirements"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/tasks">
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
