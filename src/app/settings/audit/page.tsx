import { ClipboardList } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import { formatDate, formatTime, getAuditLogsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AuditTrailPage() {
  await requireRole(adminRoles);
  const logs = await getAuditLogsForList();

  return (
    <AppShell active="Settings">
      <PageHeading
        title="Audit Trail"
        description="Recent user actions across clients, finance, documents, users, and settings."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/settings">Settings</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/settings/deployment">Deployment Readiness</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="size-4 text-teal-700" />
            Latest Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[880px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">When</th>
                <th className="py-3 font-medium">User</th>
                <th className="py-3 font-medium">Action</th>
                <th className="py-3 font-medium">Entity</th>
                <th className="py-3 font-medium">Reference</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-4">
                    {formatDate(log.createdAt)} {formatTime(log.createdAt)}
                  </td>
                  <td className="py-4">{log.actor?.name ?? "System"}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(log.action)}</Badge>
                  </td>
                  <td className="py-4">{log.entity}</td>
                  <td className="py-4 text-muted-foreground">
                    {log.entityId ?? "No reference"}
                  </td>
                </tr>
              ))}
              {!logs.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={5}>
                    No audit activity recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
