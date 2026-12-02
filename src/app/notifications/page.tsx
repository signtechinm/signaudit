import { Bell, Check, SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";

import {
  dismissNotificationAction,
  markNotificationReadAction,
} from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  getNotificationDashboard,
  getNotificationsForList,
  label,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const [notifications, dashboard] = await Promise.all([
    getNotificationsForList(),
    getNotificationDashboard(),
  ]);

  return (
    <AppShell active="Notifications">
      <PageHeading
        title="Notifications"
        description="Task, invoice, renewal, vendor, and salary reminders in one inbox."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/notifications/settings">
            <SlidersHorizontal />
            Settings
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/automation">Automation Logs</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Unread</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.unread}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Due Now</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.dueToday}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Automation Runs</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.automationRuns}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Bell className="size-4 text-amber-600" />
            Reminder Inbox
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Reminder</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Due</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {notifications.map((notification) => (
                <tr key={notification.id}>
                  <td className="py-4">
                    <p className="font-medium">{notification.title}</p>
                    <p className="max-w-xl text-muted-foreground">
                      {notification.message}
                    </p>
                  </td>
                  <td className="py-4">{label(notification.type)}</td>
                  <td className="py-4">{formatDate(notification.dueAt)}</td>
                  <td className="py-4">
                    <Badge
                      variant={
                        notification.status === "UNREAD" ? "default" : "secondary"
                      }
                    >
                      {label(notification.status)}
                    </Badge>
                  </td>
                  <td className="py-4">
                    <div className="flex gap-2">
                      {notification.status === "UNREAD" ? (
                        <form action={markNotificationReadAction}>
                          <input
                            name="id"
                            type="hidden"
                            value={notification.id}
                          />
                          <Button size="sm" type="submit" variant="outline">
                            <Check />
                            Read
                          </Button>
                        </form>
                      ) : null}
                      {notification.status !== "DISMISSED" ? (
                        <form action={dismissNotificationAction}>
                          <input
                            name="id"
                            type="hidden"
                            value={notification.id}
                          />
                          <Button size="sm" type="submit" variant="ghost">
                            <X />
                            Dismiss
                          </Button>
                        </form>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
              {!notifications.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={5}>
                    No notifications yet. Run automation to generate current reminders.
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
