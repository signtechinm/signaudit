import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createPasswordVaultItemAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";

export default async function NewPasswordVaultPage() {
  await requireRole(adminRoles);

  return (
    <AppShell active="Password Vault">
      <PageHeading
        title="Create Vault Item"
        description="Save link, name, type, username, and encrypted password."
      />

      <form action={createPasswordVaultItemAction}>
        <Card>
          <CardHeader><CardTitle className="text-base">Vault Details</CardTitle></CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Name" name="name" placeholder="GoDaddy Login" required />
              <FormField label="Type" name="type" placeholder="Domain, Hosting, Email, Social" />
              <FormField label="Link" name="link" placeholder="https://..." />
              <FormField label="Username" name="username" required />
              <FormField label="Password" name="password" required type="password" />
              <SelectField
                label="Status"
                name="isActive"
                options={[
                  { label: "Active", value: "true" },
                  { label: "Inactive", value: "false" },
                ]}
                required
              />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/password-vault">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Vault Item
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
