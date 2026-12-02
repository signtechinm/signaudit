import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createUserAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";

const roleOptions = [
  { label: "Super Admin", value: "SUPER_ADMIN" },
  { label: "Admin", value: "ADMIN" },
  { label: "Manager", value: "MANAGER" },
  { label: "Accountant", value: "ACCOUNTANT" },
  { label: "Project Coordinator", value: "PROJECT_COORDINATOR" },
  { label: "Staff", value: "STAFF" },
  { label: "Viewer", value: "VIEWER" },
];

export default async function NewUserPage() {
  await requireRole(adminRoles);

  return (
    <AppShell active="Users">
      <PageHeading
        title="Create User"
        description="Add a staff login and assign the correct operational role."
      />

      <form action={createUserAction} className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Login Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Name" name="name" required />
              <FormField label="Email" name="email" required type="email" />
              <FormField
                label="Temporary Password"
                name="password"
                required
                type="password"
              />
              <SelectField label="Role" name="role" options={roleOptions} required />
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
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/users">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save User
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
