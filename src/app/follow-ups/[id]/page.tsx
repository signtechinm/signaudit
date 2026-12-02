import { notFound } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  formatDate,
  formatTime,
  getFollowUpDetail,
  label,
} from "@/lib/queries";

type FollowUpDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function FollowUpDetailPage({
  params,
}: FollowUpDetailPageProps) {
  const { id } = await params;
  const followUp = await getFollowUpDetail(id);

  if (!followUp) {
    notFound();
  }

  return (
    <AppShell active="Follow-ups">
      <PageHeading
        title={`Follow-up: ${followUp.client.name}`}
        description="Client contact schedule and notes."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Follow-up Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Badge className="w-fit" variant="secondary">
            {label(followUp.status)}
          </Badge>
          <DetailRow label="Type" value={label(followUp.type)} />
          <DetailRow label="Client" value={followUp.client.name} />
          <DetailRow label="Project" value={followUp.project?.name} />
          <DetailRow label="Date" value={formatDate(followUp.scheduledAt)} />
          <DetailRow label="Time" value={formatTime(followUp.scheduledAt)} />
          <DetailRow label="Notes" value={followUp.notes} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
