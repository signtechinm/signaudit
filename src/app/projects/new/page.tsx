import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createProjectAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { SearchableSelect } from "@/components/searchable-select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getClientsForSelect, getUsersForSelect, getVendorsForSelect } from "@/lib/queries";

export default async function NewProjectPage() {
  const [clients, users, vendors] = await Promise.all([
    getClientsForSelect(),
    getUsersForSelect(),
    getVendorsForSelect(),
  ]);

  return (
    <AppShell active="Projects">
      <PageHeading
        title="Register Project"
        description="Create a project under a client and track ownership."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Project Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createProjectAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                label="Project Number"
                name="projectNo"
                placeholder="Auto generated if left blank"
              />
              <FormField label="Project Name" name="name" required />
              <SearchableSelect
                label="Client Name"
                name="clientName"
                options={[
                  ...clients.map((client) => ({
                    label: client.name,
                    value: client.name,
                  })),
                ]}
                placeholder="Search client, optional if vendor selected"
              />
              <FormField
                label="Project Type"
                name="type"
                placeholder="Signage, website, branding, maintenance"
                required
              />
              <FormField label="Budget" name="budget" type="number" />
              <FormField label="Expected End Date" name="expectedEnd" type="date" />
              <SelectField
                label="Status"
                name="status"
                options={[
                  { label: "Planned", value: "PLANNED" },
                  { label: "Active", value: "ACTIVE" },
                  { label: "Waiting for client", value: "WAITING_FOR_CLIENT" },
                  { label: "Waiting for vendor", value: "WAITING_FOR_VENDOR" },
                  { label: "On hold", value: "ON_HOLD" },
                ]}
              />
              <SearchableSelect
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
              <SearchableSelect
                label="Vendor"
                name="vendorName"
                options={[
                  { label: "No vendor", value: "" },
                  ...vendors.map((vendor) => ({
                    label: vendor.serviceType
                      ? `${vendor.name} (${vendor.serviceType})`
                      : vendor.name,
                    value: vendor.name,
                  })),
                ]}
                placeholder="Search vendor, optional if client selected"
              />
            </div>
            <TextareaField
              label="Description"
              name="description"
              placeholder="Scope, delivery notes, measurements, or client requirements"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/projects">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Project
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
