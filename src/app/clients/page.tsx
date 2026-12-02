import { Eye, Pencil, Plus, Save, Trash2, Users } from "lucide-react";
import Link from "next/link";

import {
  deleteClientAction,
  updateClientStatusAction,
} from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { StatusDot } from "@/components/status-dot";
import { getClientsForList } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function ClientsPage() {
  const clients = await getClientsForList();
  const activeCount = clients.filter((client) => client.status === "Active").length;
  const leadCount = clients.filter((client) => client.status === "Lead").length;
  const blockedCount = clients.filter((client) => client.status === "Blocked").length;

  return (
    <AppShell active="Clients">
      <PageHeading
        title="Clients"
        description="Register leads, active clients, contacts, and ownership."
        action={{ label: "Client", icon: <Plus />, href: "/clients/new" }}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Clients</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{activeCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Leads</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{leadCount}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Blocked</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{blockedCount}</CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <Users className="size-4 text-teal-700" />
              Client Register
            </CardTitle>
            <Button asChild size="sm">
              <Link href="/clients/new">
                <Plus />
                New Client
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[1180px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-medium">Client</th>
                <th className="py-3 pr-4 font-medium">Contact</th>
                <th className="py-3 pr-4 font-medium">Phone</th>
                <th className="py-3 pr-4 font-medium">Email</th>
                <th className="py-3 pr-4 font-medium">Work</th>
                <th className="py-3 pr-4 font-medium">Status</th>
                <th className="py-3 pr-4 font-medium">Switch</th>
                <th className="sticky right-0 bg-card py-3 pl-4 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {clients.map((client) => {
                const statusColor =
                  client.status === "Active"
                    ? "green"
                    : client.status === "Blocked"
                      ? "red"
                      : client.status === "Inactive"
                        ? "zinc"
                        : "amber";

                return (
                  <tr key={client.id}>
                    <td className="py-4 pr-4 font-medium">
                      <Link className="hover:text-teal-700" href={`/clients/${client.id}`}>
                        {client.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">{client.type}</p>
                    </td>
                    <td className="py-4 pr-4">{client.contact}</td>
                    <td className="py-4 pr-4">{client.phone}</td>
                    <td className="py-4 pr-4">{client.email}</td>
                    <td className="py-4 pr-4">
                      <span className="font-medium">{client.projectCount}</span> projects
                      <span className="mx-2 text-muted-foreground">/</span>
                      <span className="font-medium">{client.taskCount}</span> tasks
                    </td>
                    <td className="py-4 pr-4">
                      <Badge variant="secondary">
                        <StatusDot color={statusColor} />
                        {client.status}
                      </Badge>
                    </td>
                    <td className="py-4 pr-4">
                      <form action={updateClientStatusAction} className="flex gap-2">
                        <input name="id" type="hidden" value={client.id} />
                        <select
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs"
                          defaultValue={client.statusValue}
                          name="status"
                        >
                          <option value="LEAD">Lead</option>
                          <option value="ACTIVE">Active</option>
                          <option value="INACTIVE">Inactive</option>
                          <option value="BLOCKED">Blocked</option>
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
                          <Link href={`/clients/${client.id}`}>
                            <Eye />
                            View
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/clients/${client.id}/edit`}>
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                        <form action={deleteClientAction}>
                          <input name="id" type="hidden" value={client.id} />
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
              {!clients.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={8}>
                    No clients registered yet.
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
