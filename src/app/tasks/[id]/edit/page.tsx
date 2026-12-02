import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updateTaskAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTaskDetail } from "@/lib/queries";

type EditTaskPageProps = {
  params: Promise<{ id: string }>;
};

function dateInputValue(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function EditTaskPage({ params }: EditTaskPageProps) {
  const { id } = await params;
  const task = await getTaskDetail(id);

  if (!task) {
    notFound();
  }

  return (
    <AppShell active="Tasks">
      <PageHeading title={`Edit ${task.title}`} description="Update task assignment and progress." />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateTaskAction} className="grid gap-5">
            <input name="id" type="hidden" value={task.id} />
            <div className="grid gap-4 md:grid-cols-2">
              <FormField defaultValue={task.title} label="Task Title" name="title" required />
              <FormField
                defaultValue={task.project?.name ?? ""}
                label="Project Name"
                name="projectName"
              />
              <FormField
                defaultValue={task.client?.name ?? ""}
                label="Client Name"
                name="clientName"
              />
              <FormField label="Assigned To" name="assigneeName" />
              <FormField
                defaultValue={dateInputValue(task.dueDate)}
                label="Due Date"
                name="dueDate"
                type="date"
              />
              <SelectField
                defaultValue={task.priority}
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
                defaultValue={task.status}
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
              defaultValue={task.description ?? ""}
              label="Description"
              name="description"
              placeholder="Task details, internal instructions, or completion requirements"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href={`/tasks/${task.id}`}>
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Changes
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
