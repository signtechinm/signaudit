import { Play, Zap } from "lucide-react";
import Link from "next/link";

import { runAutomationNowAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, formatTime, getAutomationLogsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function AutomationPage() {
  const logs = await getAutomationLogsForList();

  return (
    <AppShell active="Automation">
      <PageHeading
        title="Automation"
        description="Run reminder jobs and review automation history."
      />

      <div className="flex flex-wrap gap-2">
        <form action={runAutomationNowAction}>
          <Button type="submit">
            <Play />
            Run Reminders
          </Button>
        </form>
        <Button asChild variant="outline">
          <Link href="/notifications">Notification Inbox</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/notifications/settings">Reminder Settings</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Zap className="size-4 text-amber-600" />
            Automation Log
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Job</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Message</th>
                <th className="py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {logs.map((log) => (
                <tr key={log.id}>
                  <td className="py-4 font-medium">{label(log.jobName)}</td>
                  <td className="py-4">
                    <Badge variant={log.status === "FAILED" ? "destructive" : "secondary"}>
                      {label(log.status)}
                    </Badge>
                  </td>
                  <td className="py-4">{log.message}</td>
                  <td className="py-4">
                    {formatDate(log.createdAt)} {formatTime(log.createdAt)}
                  </td>
                </tr>
              ))}
              {!logs.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={4}>
                    No automation runs yet.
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
