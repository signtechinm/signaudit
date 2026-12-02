import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteClientAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getClientDetail, label } from "@/lib/queries";

type ClientDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ClientDetailPage({ params }: ClientDetailPageProps) {
  const { id } = await params;
  const client = await getClientDetail(id);

  if (!client) {
    notFound();
  }

  return (
    <AppShell active="Clients">
      <PageHeading
        title={client.name}
        description="Client profile, contacts, projects, tasks, and follow-ups."
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href={`/clients/${client.id}/edit`}>
            <Pencil />
            Edit Client
          </Link>
        </Button>
        <form action={deleteClientAction}>
          <input name="id" type="hidden" value={client.id} />
          <Button type="submit" variant="destructive">
            <Trash2 />
            Delete Client
          </Button>
        </form>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Client Information</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant="secondary">
              {label(client.status)}
            </Badge>
            <DetailRow label="Company" value={client.companyName} />
            <DetailRow label="Phone" value={client.phone} />
            <DetailRow label="Email" value={client.email} />
            <DetailRow label="Type" value={label(client.type)} />
            <DetailRow label="Tax Number" value={client.taxNumber} />
            <DetailRow label="Notes" value={client.notes} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Timeline Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-3">
            <DetailRow label="Contacts" value={String(client.contacts.length)} />
            <DetailRow label="Projects" value={String(client.projects.length)} />
            <DetailRow label="Tasks" value={String(client.tasks.length)} />
            <DetailRow
              label="Follow-ups"
              value={String(client.followUps.length)}
            />
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
