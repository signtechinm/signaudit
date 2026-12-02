import { Save, SlidersHorizontal } from "lucide-react";
import Link from "next/link";

import { saveReminderSettingAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { getReminderSettingsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

const notificationTypes = [
  "TASK_REMINDER",
  "TASK_OVERDUE",
  "FOLLOW_UP_REMINDER",
  "INVOICE_DUE",
  "INVOICE_OVERDUE",
  "SUBSCRIPTION_RENEWAL",
  "VENDOR_PAYMENT_DUE",
  "SALARY_PAYMENT_DUE",
  "GENERAL_REMINDER",
  "DAILY_SUMMARY",
  "SYSTEM",
];

const channels = ["IN_APP", "EMAIL", "SMS", "WHATSAPP"];

export default async function NotificationSettingsPage() {
  const settings = await getReminderSettingsForList();

  return (
    <AppShell active="Notifications">
      <PageHeading
        title="Reminder Settings"
        description="Control reminder type, channel, advance days, and preferred send hour."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/notifications">Inbox</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/automation">Automation Logs</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <SlidersHorizontal className="size-4 text-teal-700" />
            Add or Update Setting
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form
            action={saveReminderSettingAction}
            className="grid gap-4 md:grid-cols-[1.2fr_1fr_1fr_1fr_1fr_auto]"
          >
            <label className="space-y-2 text-sm">
              <span className="font-medium">Type</span>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                name="type"
              >
                {notificationTypes.map((type) => (
                  <option key={type} value={type}>
                    {label(type)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Channel</span>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                name="channel"
              >
                {channels.map((channel) => (
                  <option key={channel} value={channel}>
                    {label(channel)}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Enabled</span>
              <select
                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                name="enabled"
              >
                <option value="true">Enabled</option>
                <option value="false">Paused</option>
              </select>
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Days Before</span>
              <Input defaultValue="0" min="0" name="daysBefore" type="number" />
            </label>
            <label className="space-y-2 text-sm">
              <span className="font-medium">Hour</span>
              <Input defaultValue="9" max="23" min="0" name="hour" type="number" />
            </label>
            <div className="flex items-end">
              <Button className="w-full" type="submit">
                <Save />
                Save
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Configured Reminders</CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Channel</th>
                <th className="py-3 font-medium">Advance</th>
                <th className="py-3 font-medium">Hour</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {settings.map((setting) => (
                <tr key={setting.id}>
                  <td className="py-4 font-medium">{label(setting.type)}</td>
                  <td className="py-4">{label(setting.channel)}</td>
                  <td className="py-4">{setting.daysBefore} days</td>
                  <td className="py-4">{setting.hour}:00</td>
                  <td className="py-4">
                    <Badge variant={setting.enabled ? "default" : "secondary"}>
                      {setting.enabled ? "Enabled" : "Paused"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {!settings.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={5}>
                    No reminder settings saved yet.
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
