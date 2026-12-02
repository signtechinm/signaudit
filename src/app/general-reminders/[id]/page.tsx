import { ExternalLink, PauseCircle, PlayCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { toggleGeneralReminderAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, getGeneralReminderDetail, label } from "@/lib/queries";

type GeneralReminderDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function GeneralReminderDetailPage({
  params,
}: GeneralReminderDetailPageProps) {
  const { id } = await params;
  const reminder = await getGeneralReminderDetail(id);

  if (!reminder) {
    notFound();
  }

  return (
    <AppShell active="Reminders">
      <PageHeading
        title={reminder.name}
        description={`${reminder.category.name} · ${formatDate(reminder.expiryDate)}`}
      />

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <Card>
          <CardHeader><CardTitle className="text-base">Reminder Summary</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant={reminder.isActive ? "default" : "secondary"}>
              {reminder.isActive ? "Active" : "Paused"}
            </Badge>
            <DetailRow label="Category" value={reminder.category.name} />
            <DetailRow label="Type" value={reminder.type || "General"} />
            <DetailRow label="Expiry Date" value={formatDate(reminder.expiryDate)} />
            <DetailRow label="Notification Period" value={`${reminder.notificationDays} days before`} />
            <DetailRow label="Frequency" value={label(reminder.frequency)} />
            <form action={toggleGeneralReminderAction}>
              <input name="id" type="hidden" value={reminder.id} />
              <input name="isActive" type="hidden" value={String(!reminder.isActive)} />
              <Button className="w-full" type="submit" variant="outline">
                {reminder.isActive ? <PauseCircle /> : <PlayCircle />}
                {reminder.isActive ? "Pause Reminder" : "Activate Reminder"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Access Details</CardTitle></CardHeader>
          <CardContent className="grid gap-3">
            {reminder.link ? (
              <Button asChild className="w-fit" variant="outline">
                <Link href={reminder.link} target="_blank">
                  <ExternalLink />
                  Open Link
                </Link>
              </Button>
            ) : null}
            <DetailRow label="Link" value={reminder.link} />
            <DetailRow label="Username" value={reminder.username} />
            <DetailRow label="Password" value={reminder.password || "Not saved"} />
            <DetailRow label="Notes" value={reminder.notes} />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
