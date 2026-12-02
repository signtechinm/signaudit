import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updateProjectAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getClientsForSelect, getProjectDetail, getUsersForSelect } from "@/lib/queries";

type EditProjectPageProps = {
  params: Promise<{ id: string }>;
};

const statusOptions = [
  { label: "Planned", value: "PLANNED" },
  { label: "Active", value: "ACTIVE" },
  { label: "Waiting for client", value: "WAITING_FOR_CLIENT" },
  { label: "Waiting for vendor", value: "WAITING_FOR_VENDOR" },
  { label: "Completed", value: "COMPLETED" },
  { label: "Cancelled", value: "CANCELLED" },
  { label: "On hold", value: "ON_HOLD" },
];

function dateInputValue(date: Date | null) {
  return date ? date.toISOString().slice(0, 10) : "";
}

export default async function EditProjectPage({ params }: EditProjectPageProps) {
  const { id } = await params;
  const [project, clients, users] = await Promise.all([
    getProjectDetail(id),
    getClientsForSelect(),
    getUsersForSelect(),
  ]);

  if (!project) {
    notFound();
  }

  return (
    <AppShell active="Projects">
      <PageHeading
        title={`Edit ${project.name}`}
        description={`${project.projectNo} · ${project.client.name}`}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateProjectAction} className="grid gap-5">
            <input name="id" type="hidden" value={project.id} />
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                defaultValue={project.projectNo}
                label="Project Number"
                name="projectNo"
                required
              />
              <FormField
                defaultValue={project.name}
                label="Project Name"
                name="name"
                required
              />
              <SearchableSelect
                defaultValue={project.client.name}
                label="Client Name"
                name="clientName"
                options={[
                  ...clients.map((client) => ({
                    label: client.name,
                    value: client.name,
                  })),
                ]}
                placeholder="Search client"
                required
              />
              <FormField
                defaultValue={project.type}
                label="Project Type"
                name="type"
                placeholder="Signage, website, branding, maintenance"
                required
              />
              <FormField
                defaultValue={project.budget?.toString() ?? ""}
                label="Budget"
                name="budget"
                type="number"
              />
              <FormField
                defaultValue={dateInputValue(project.expectedEnd)}
                label="Expected End Date"
                name="expectedEnd"
                type="date"
              />
              <SelectField
                defaultValue={project.status}
                label="Status"
                name="status"
                options={statusOptions}
              />
              <SearchableSelect
                defaultValue={project.managerId ?? ""}
                label="Project Manager"
                name="managerId"
                options={[
                  { label: "Unassigned", value: "" },
                  ...users.map((user) => ({
                    label: `${user.name} (${user.role.toLowerCase().replaceAll("_", " ")})`,
                    value: user.id,
                  })),
                ]}
                placeholder="Search user"
              />
            </div>
            <TextareaField
              defaultValue={project.description ?? ""}
              label="Description"
              name="description"
              placeholder="Scope, delivery notes, measurements, or client requirements"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href={`/projects/${project.id}`}>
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
