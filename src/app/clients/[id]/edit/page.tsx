import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updateClientAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getClientDetail } from "@/lib/queries";

type EditClientPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditClientPage({ params }: EditClientPageProps) {
  const { id } = await params;
  const client = await getClientDetail(id);

  if (!client) {
    notFound();
  }

  const primaryContact = client.contacts[0];

  return (
    <AppShell active="Clients">
      <PageHeading
        title={`Edit ${client.name}`}
        description="Update client profile, status, and primary contact."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Client Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={updateClientAction} className="grid gap-5">
            <input name="id" type="hidden" value={client.id} />
            <div className="grid gap-4 md:grid-cols-2">
              <FormField defaultValue={client.name} label="Client Name" name="name" required />
              <FormField
                defaultValue={client.companyName ?? ""}
                label="Company Name"
                name="companyName"
              />
              <FormField
                defaultValue={primaryContact?.name ?? client.name}
                label="Contact Person"
                name="contactName"
                required
              />
              <FormField defaultValue={client.phone ?? ""} label="Phone" name="phone" required />
              <FormField defaultValue={client.email ?? ""} label="Email" name="email" type="email" />
              <FormField
                defaultValue={client.taxNumber ?? ""}
                label="Tax / GST Number"
                name="taxNumber"
              />
              <SelectField
                defaultValue={client.type}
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
                defaultValue={client.status}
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
              defaultValue={client.notes ?? ""}
              label="Notes"
              name="notes"
              placeholder="Important client context, requirements, or follow-up notes"
            />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href={`/clients/${client.id}`}>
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
