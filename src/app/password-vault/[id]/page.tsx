import { ExternalLink, KeyRound, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { updatePasswordVaultItemAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import { getPasswordVaultItemDetail } from "@/lib/queries";

type PasswordVaultDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function PasswordVaultDetailPage({
  params,
}: PasswordVaultDetailPageProps) {
  await requireRole(adminRoles);
  const { id } = await params;
  const item = await getPasswordVaultItemDetail(id);

  if (!item) {
    notFound();
  }

  return (
    <AppShell active="Password Vault">
      <PageHeading
        title={item.name}
        description={`${item.type || "General"} · ${item.username}`}
      />

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-4 text-amber-600" />
              Saved Access
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant={item.isActive ? "default" : "secondary"}>
              {item.isActive ? "Active" : "Inactive"}
            </Badge>
            {item.link ? (
              <Button asChild className="w-fit" variant="outline">
                <Link href={item.link} target="_blank">
                  <ExternalLink />
                  Open Link
                </Link>
              </Button>
            ) : null}
            <DetailRow label="Type" value={item.type || "General"} />
            <DetailRow label="Link" value={item.link} />
            <DetailRow label="Username" value={item.username} />
            <DetailRow label="Password" value={item.password} />
            <DetailRow label="Notes" value={item.notes} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Update Vault Item</CardTitle></CardHeader>
          <CardContent>
            <form action={updatePasswordVaultItemAction} className="grid gap-4">
              <input name="id" type="hidden" value={item.id} />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField defaultValue={item.name} label="Name" name="name" required />
                <FormField defaultValue={item.type ?? ""} label="Type" name="type" />
                <FormField defaultValue={item.link ?? ""} label="Link" name="link" />
                <FormField defaultValue={item.username} label="Username" name="username" required />
                <FormField defaultValue={item.password} label="Password" name="password" required type="password" />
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
              <TextareaField defaultValue={item.notes ?? ""} label="Notes" name="notes" />
              <div className="flex justify-end">
                <Button type="submit">
                  <Save />
                  Save Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
