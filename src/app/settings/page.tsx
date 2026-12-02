import { ClipboardList, Save, Settings } from "lucide-react";
import Link from "next/link";

import { saveAppSettingsAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import { getAppSettingsMap } from "@/lib/queries";

export const dynamic = "force-dynamic";

function value(settings: Record<string, string>, key: string, fallback = "") {
  return settings[key] || fallback;
}

export default async function SettingsPage() {
  await requireRole(adminRoles);
  const settings = await getAppSettingsMap();

  return (
    <AppShell active="Settings">
      <PageHeading
        title="Settings"
        description="Company profile, payment details, document defaults, and deployment values."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/settings/audit">
            <ClipboardList />
            Audit Trail
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/settings/deployment">Deployment Readiness</Link>
        </Button>
      </div>

      <form action={saveAppSettingsAction} className="grid gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Settings className="size-4 text-teal-700" />
              Company Profile
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                defaultValue={value(settings, "company.name", "SignTech Info & Marketing")}
                label="Company Name"
                name="companyName"
                required
              />
              <FormField
                defaultValue={value(settings, "company.legalName", "SignTech Info & Marketing")}
                label="Legal Name"
                name="legalName"
              />
              <FormField
                defaultValue={value(settings, "company.phonePrimary", "+91 7012 808 718")}
                label="Primary Phone"
                name="phonePrimary"
              />
              <FormField
                defaultValue={value(settings, "company.phoneSecondary", "+91 7034 076 484")}
                label="Secondary Phone"
                name="phoneSecondary"
              />
              <FormField
                defaultValue={value(settings, "company.email", "info@signtechinm.com")}
                label="Email"
                name="email"
                type="email"
              />
              <FormField
                defaultValue={value(settings, "company.website", "www.signtechinm.com")}
                label="Website"
                name="website"
              />
              <FormField
                defaultValue={value(settings, "company.addressLine1", "3 Way Junction, Peringottukara")}
                label="Address Line 1"
                name="addressLine1"
              />
              <FormField
                defaultValue={value(settings, "company.addressLine2", "Kerala, India - 680565")}
                label="Address Line 2"
                name="addressLine2"
              />
              <FormField
                defaultValue={value(settings, "company.taxNumber")}
                label="Tax Number"
                name="taxNumber"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Payment Details</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <FormField
              defaultValue={value(settings, "bank.upiId", "shafeekes999-1@okhdfcbank")}
              label="UPI ID"
              name="upiId"
            />
            <FormField
              defaultValue={value(settings, "bank.accountName", "SHAFEEK ES")}
              label="Account Name"
              name="bankAccountName"
            />
            <FormField
              defaultValue={value(settings, "bank.name", "South Indian Bank")}
              label="Bank Name"
              name="bankName"
            />
            <FormField
              defaultValue={value(settings, "bank.branch", "Peringottukara 0068")}
              label="Branch"
              name="bankBranch"
            />
            <FormField
              defaultValue={value(settings, "bank.accountNo", "0068053000010848")}
              label="Account Number"
              name="bankAccountNo"
            />
            <FormField
              defaultValue={value(settings, "bank.ifsc", "SIBL0000068")}
              label="IFSC"
              name="bankIfsc"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Documents and Deployment</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4">
            <TextareaField
              defaultValue={value(settings, "document.footer", "SignTech info&marketing Powered by SIGN GENESIS")}
              label="Document Footer"
              name="documentFooter"
            />
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                defaultValue={value(settings, "deployment.automationBaseUrl", "http://localhost:3000")}
                label="Automation Base URL"
                name="automationBaseUrl"
              />
              <FormField
                defaultValue={value(settings, "deployment.productionUrl")}
                label="Production URL"
                name="productionUrl"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit">
                <Save />
                Save Settings
              </Button>
            </div>
          </CardContent>
        </Card>
      </form>
    </AppShell>
  );
}
