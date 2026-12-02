import { CheckCircle2, CircleAlert, ServerCog } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import { getSystemReadiness } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DeploymentReadinessPage() {
  await requireRole(adminRoles);
  const checks = await getSystemReadiness();
  const passed = checks.filter((check) => check.status).length;

  return (
    <AppShell active="Settings">
      <PageHeading
        title="Deployment Readiness"
        description="Production checklist for environment, settings, automation, and data readiness."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/settings">Settings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/settings/audit">Audit Trail</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Checks Passed</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {passed}/{checks.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Health Endpoint</CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild variant="outline">
              <Link href="/api/health">Open Health JSON</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Automation Command</CardTitle>
          </CardHeader>
          <CardContent className="text-sm font-medium">
            npm run automation:run
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ServerCog className="size-4 text-teal-700" />
            Readiness Checklist
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {checks.map((check) => (
            <div
              className="grid gap-3 rounded-md border p-4 md:grid-cols-[auto_1fr_auto]"
              key={check.item}
            >
              {check.status ? (
                <CheckCircle2 className="mt-0.5 size-5 text-teal-700" />
              ) : (
                <CircleAlert className="mt-0.5 size-5 text-amber-600" />
              )}
              <div>
                <p className="font-medium">{check.item}</p>
                <p className="text-sm text-muted-foreground">{check.note}</p>
              </div>
              <Badge variant={check.status ? "default" : "secondary"}>
                {check.status ? "Ready" : "Needs Setup"}
              </Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
