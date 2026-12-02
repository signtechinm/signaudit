import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createCashBankAccountAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewCashBankAccountPage() {
  return (
    <AppShell active="Accounts">
      <PageHeading
        title="Add Cash / Bank Account"
        description="Create cash, bank, UPI, or gateway account tracking."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Account Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createCashBankAccountAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Account Name" name="name" required />
              <FormField label="Opening Balance" name="openingBalance" type="number" />
              <SelectField
                label="Type"
                name="type"
                options={[
                  { label: "Bank", value: "BANK" },
                  { label: "Cash", value: "CASH" },
                  { label: "UPI", value: "UPI" },
                  { label: "Gateway", value: "GATEWAY" },
                  { label: "Other", value: "OTHER" },
                ]}
              />
              <SelectField
                label="Status"
                name="isActive"
                options={[
                  { label: "Active", value: "true" },
                  { label: "Inactive", value: "false" },
                ]}
              />
            </div>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/accounts">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Account
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
