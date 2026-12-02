import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteProjectAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, getProjectDetail, label } from "@/lib/queries";

type ProjectDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function ProjectDetailPage({
  params,
}: ProjectDetailPageProps) {
  const { id } = await params;
  const project = await getProjectDetail(id);

  if (!project) {
    notFound();
  }

  return (
    <AppShell active="Projects">
      <PageHeading
        title={project.name}
        description={`${project.projectNo} · ${project.client.name}`}
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href={`/projects/${project.id}/edit`}>
            <Pencil />
            Edit Project
          </Link>
        </Button>
        <form action={deleteProjectAction}>
          <input name="id" type="hidden" value={project.id} />
          <Button type="submit" variant="destructive">
            <Trash2 />
            Delete Project
          </Button>
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Project Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Badge className="w-fit" variant="secondary">
            {label(project.status)}
          </Badge>
          <DetailRow label="Type" value={project.type} />
          <DetailRow label="Client" value={project.client.name} />
          <DetailRow label="Expected End" value={formatDate(project.expectedEnd)} />
          <DetailRow label="Budget" value={project.budget?.toString()} />
          <DetailRow label="Tasks" value={String(project.tasks.length)} />
          <DetailRow label="Follow-ups" value={String(project.followUps.length)} />
          <DetailRow label="Description" value={project.description} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
