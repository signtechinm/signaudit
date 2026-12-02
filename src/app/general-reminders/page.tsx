import { AlarmClock, Plus, Tags } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  getGeneralReminderDashboard,
  getGeneralRemindersForList,
  label,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function GeneralRemindersPage() {
  const [reminders, dashboard] = await Promise.all([
    getGeneralRemindersForList(),
    getGeneralReminderDashboard(),
  ]);

  return (
    <AppShell active="Reminders">
      <PageHeading
        title="General Reminders"
        description="Track domain expiry, renewals, subscriptions, certificates, and other dated reminders."
        action={{ label: "Reminder", icon: <Plus />, href: "/general-reminders/new" }}
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/general-reminders/categories">
            <Tags />
            Categories
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader><CardTitle className="text-sm">Active</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{dashboard.active}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Expiring 30 Days</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{dashboard.expiring}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Expired</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{dashboard.expired}</CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-sm">Categories</CardTitle></CardHeader>
          <CardContent className="text-2xl font-semibold">{dashboard.categories}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <AlarmClock className="size-4 text-teal-700" />
            Reminder Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Category</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Expiry</th>
                <th className="py-3 font-medium">Notify</th>
                <th className="py-3 font-medium">Frequency</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {reminders.map((reminder) => (
                <tr key={reminder.id}>
                  <td className="py-4 font-medium">
                    <Link className="hover:text-teal-700" href={`/general-reminders/${reminder.id}`}>
                      {reminder.name}
                    </Link>
                  </td>
                  <td className="py-4">{reminder.category.name}</td>
                  <td className="py-4">{reminder.type || "General"}</td>
                  <td className="py-4">{formatDate(reminder.expiryDate)}</td>
                  <td className="py-4">{reminder.notificationDays} days before</td>
                  <td className="py-4">{label(reminder.frequency)}</td>
                  <td className="py-4">
                    <Badge variant={reminder.isActive ? "default" : "secondary"}>
                      {reminder.isActive ? "Active" : "Paused"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {!reminders.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={7}>
                    No reminders created yet.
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
