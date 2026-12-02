import { Plus, ShieldCheck, Users } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import { formatDate, getUserDashboard, getUsersForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function UsersPage() {
  await requireRole(adminRoles);
  const [users, dashboard] = await Promise.all([
    getUsersForList(),
    getUserDashboard(),
  ]);

  return (
    <AppShell active="Users">
      <PageHeading
        title="Users"
        description="Manage staff logins, roles, access status, and password resets."
        action={{ label: "User", icon: <Plus />, href: "/users/new" }}
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total Users</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.total}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.active}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Inactive</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.inactive}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Admins</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.admins}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Users className="size-4 text-teal-700" />
            User Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">User</th>
                <th className="py-3 font-medium">Role</th>
                <th className="py-3 font-medium">Workload</th>
                <th className="py-3 font-medium">Status</th>
                <th className="py-3 font-medium">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {users.map((user) => (
                <tr key={user.id}>
                  <td className="py-4">
                    <Link className="font-medium hover:text-teal-700" href={`/users/${user.id}`}>
                      {user.name}
                    </Link>
                    <p className="text-muted-foreground">{user.email}</p>
                  </td>
                  <td className="py-4">
                    <span className="inline-flex items-center gap-2">
                      <ShieldCheck className="size-4 text-muted-foreground" />
                      {label(user.role)}
                    </span>
                  </td>
                  <td className="py-4">
                    {user.assignedTasks.length} tasks · {user.followUps.length} follow-ups
                  </td>
                  <td className="py-4">
                    <Badge variant={user.isActive ? "default" : "secondary"}>
                      {user.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                  <td className="py-4">{formatDate(user.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
