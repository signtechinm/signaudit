import { Eye, FolderKanban, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { deleteProjectAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { StatusDot } from "@/components/status-dot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getProjectsForList } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ProjectsPage() {
  const projects = await getProjectsForList();
  const activeCount = projects.filter((project) => project.status === "Active").length;
  const waitingCount = projects.filter((project) =>
    project.status.toLowerCase().includes("waiting"),
  ).length;
  const completedCount = projects.filter((project) => project.status === "Completed").length;

  return (
    <AppShell active="Projects">
      <PageHeading
        title="Projects"
        description="Track SignTech work from registration to completion."
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Projects</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{activeCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Waiting</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{waitingCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Completed</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{completedCount}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <FolderKanban className="size-4 text-teal-700" />
              Project Register
            </CardTitle>
            <Button asChild size="sm">
              <Link href="/projects/new">
                <Plus />
                New Project
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[1320px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-medium">Project No</th>
                <th className="py-3 pr-4 font-medium">Project</th>
                <th className="py-3 pr-4 font-medium">Client</th>
                <th className="py-3 pr-4 font-medium">Type</th>
                <th className="py-3 pr-4 font-medium">Budget</th>
                <th className="py-3 pr-4 font-medium">Payment</th>
                <th className="py-3 pr-4 font-medium">Due</th>
                <th className="py-3 pr-4 font-medium">Work</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="sticky right-0 bg-card py-3 pl-4 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {projects.map((project) => {
                const isSample = project.id.startsWith("sample-");
                const statusColor =
                  project.status === "Active"
                    ? "green"
                    : project.status === "Completed"
                      ? "zinc"
                      : project.status === "Cancelled"
                        ? "red"
                        : "amber";
                const paymentColor =
                  project.paymentStatus === "Paid"
                    ? "green"
                    : project.paymentStatus === "Partial"
                      ? "amber"
                      : project.paymentStatus === "Unpaid"
                        ? "red"
                        : "zinc";

                return (
                  <tr key={project.id}>
                    <td className="py-4 pr-4 font-medium">{project.projectNo}</td>
                    <td className="py-4 pr-4">
                      {isSample ? (
                        <span className="font-medium">{project.name}</span>
                      ) : (
                        <Link
                          className="font-medium hover:text-teal-700"
                          href={`/projects/${project.id}`}
                        >
                          {project.name}
                        </Link>
                      )}
                      <p className="text-xs text-muted-foreground">
                        Manager: {project.manager}
                      </p>
                    </td>
                    <td className="py-4 pr-4">{project.client}</td>
                    <td className="py-4 pr-4">{project.type}</td>
                    <td className="py-4 pr-4">{project.budget}</td>
                    <td className="py-4 pr-4">
                      <Badge className="w-fit" variant="secondary">
                        <StatusDot color={paymentColor} />
                        {project.paymentStatus}
                      </Badge>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {project.paymentSummary}
                      </p>
                    </td>
                    <td className="py-4 pr-4">{project.due}</td>
                    <td className="py-4 pr-4">
                      <span className="font-medium">{project.taskCount}</span> tasks
                      <span className="mx-2 text-muted-foreground">/</span>
                      <span className="font-medium">{project.followUpCount}</span> follow-ups
                    </td>
                    <td className="py-4 pr-4">
                      <Badge className="w-fit" variant="secondary">
                        <StatusDot color={statusColor} />
                        {project.status}
                      </Badge>
                    </td>
                    <td className="sticky right-0 bg-card py-4 pl-4">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link aria-label={`View ${project.name}`} href={`/projects/${project.id}`}>
                            <Eye />
                            View
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link
                            aria-label={`Edit ${project.name}`}
                            href={`/projects/${project.id}/edit`}
                          >
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                        <form action={deleteProjectAction}>
                          <input name="id" type="hidden" value={project.id} />
                          <Button
                            aria-label={`Delete ${project.name}`}
                            size="sm"
                            type="submit"
                            variant="destructive"
                          >
                            <Trash2 />
                            Delete
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!projects.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={10}>
                    No projects registered yet.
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
