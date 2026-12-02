import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { deleteTaskAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate, getTaskDetail, label } from "@/lib/queries";

type TaskDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function TaskDetailPage({ params }: TaskDetailPageProps) {
  const { id } = await params;
  const task = await getTaskDetail(id);

  if (!task) {
    notFound();
  }

  return (
    <AppShell active="Tasks">
      <PageHeading title={task.title} description="Task detail and assignment." />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href={`/tasks/${task.id}/edit`}>
            <Pencil />
            Edit Task
          </Link>
        </Button>
        <form action={deleteTaskAction}>
          <input name="id" type="hidden" value={task.id} />
          <Button type="submit" variant="destructive">
            <Trash2 />
            Delete Task
          </Button>
        </form>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Task Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Badge className="w-fit">{label(task.priority)}</Badge>
          <DetailRow label="Status" value={label(task.status)} />
          <DetailRow label="Client" value={task.client?.name} />
          <DetailRow label="Project" value={task.project?.name} />
          <DetailRow label="Due Date" value={formatDate(task.dueDate)} />
          <DetailRow label="Description" value={task.description} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
