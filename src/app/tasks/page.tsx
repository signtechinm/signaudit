import { Eye, ListTodo, Pencil, Plus, Save, Trash2 } from "lucide-react";
import Link from "next/link";

import { deleteTaskAction, updateTaskStatusAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { StatusDot } from "@/components/status-dot";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getTasksForList } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const tasks = await getTasksForList();
  const openCount = tasks.filter((task) =>
    ["PENDING", "IN_PROGRESS", "WAITING"].includes(task.statusValue),
  ).length;
  const urgentCount = tasks.filter((task) => task.priority === "Urgent").length;
  const completedCount = tasks.filter((task) => task.status === "Completed").length;

  return (
    <AppShell active="Tasks">
      <PageHeading
        title="Tasks"
        description="Assign work, track priority, and prevent missed deadlines."
        action={{ label: "Task", icon: <Plus />, href: "/tasks/new" }}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Open Tasks</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{openCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Urgent</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{urgentCount}</CardContent>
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
              <ListTodo className="size-4 text-teal-700" />
              Work Queue
            </CardTitle>
            <Button asChild size="sm">
              <Link href="/tasks/new">
                <Plus />
                New Task
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-medium">Task</th>
                <th className="py-3 pr-4 font-medium">Project</th>
                <th className="py-3 pr-4 font-medium">Client</th>
                <th className="py-3 pr-4 font-medium">Owner</th>
                <th className="py-3 pr-4 font-medium">Priority</th>
                <th className="py-3 pr-4 font-medium">Due</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 pr-4 font-medium">Switch</th>
                <th className="sticky right-0 bg-card py-3 pl-4 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {tasks.map((task) => {
                const statusColor =
                  task.status === "Completed"
                    ? "green"
                    : task.status === "Cancelled"
                      ? "zinc"
                      : task.priority === "Urgent"
                        ? "red"
                        : "amber";

                return (
                  <tr key={task.id}>
                    <td className="py-4 pr-4 font-medium">
                      <Link className="hover:text-teal-700" href={`/tasks/${task.id}`}>
                        {task.title}
                      </Link>
                    </td>
                    <td className="py-4 pr-4">{task.project}</td>
                    <td className="py-4 pr-4">{task.client}</td>
                    <td className="py-4 pr-4">{task.owner}</td>
                    <td className="py-4 pr-4">
                      <Badge
                        variant={
                          task.priority === "High" || task.priority === "Urgent"
                            ? "default"
                            : "outline"
                        }
                      >
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">{task.due}</td>
                    <td className="py-4 pr-4">
                      <Badge variant="secondary">
                        <StatusDot color={statusColor} />
                        {task.status}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">
                      <form action={updateTaskStatusAction} className="flex gap-2">
                        <input name="id" type="hidden" value={task.id} />
                        <select
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                          defaultValue={task.statusValue}
                          name="status"
                        >
                          <option value="PENDING">Pending</option>
                          <option value="IN_PROGRESS">In progress</option>
                          <option value="WAITING">Waiting</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CANCELLED">Cancelled</option>
                        </select>
                        <Button size="sm" type="submit" variant="outline">
                          <Save />
                          Save
                        </Button>
                      </form>
                    </td>
                    <td className="sticky right-0 bg-card py-4 pl-4">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/tasks/${task.id}`}>
                            <Eye />
                            View
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/tasks/${task.id}/edit`}>
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                        <form action={deleteTaskAction}>
                          <input name="id" type="hidden" value={task.id} />
                          <Button size="sm" type="submit" variant="destructive">
                            <Trash2 />
                            Delete
                          </Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {!tasks.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={9}>
                    No tasks created yet.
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
