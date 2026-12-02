import { KeyRound, Save, ShieldCheck } from "lucide-react";
import { notFound } from "next/navigation";

import {
  resetUserPasswordAction,
  updateUserRoleStatusAction,
} from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { adminRoles, requireRole } from "@/lib/auth";
import { rolePermissions } from "@/lib/permissions";
import { formatDate, getUserDetail, label } from "@/lib/queries";

type UserDetailPageProps = {
  params: Promise<{ id: string }>;
};

const roleOptions = [
  "SUPER_ADMIN",
  "ADMIN",
  "MANAGER",
  "ACCOUNTANT",
  "PROJECT_COORDINATOR",
  "STAFF",
  "VIEWER",
];

export default async function UserDetailPage({ params }: UserDetailPageProps) {
  await requireRole(adminRoles);
  const { id } = await params;
  const user = await getUserDetail(id);

  if (!user) {
    notFound();
  }

  return (
    <AppShell active="Users">
      <PageHeading
        title={user.name}
        description={`${user.email} · ${label(user.role)}`}
      />

      <div className="grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">User Summary</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Badge className="w-fit" variant={user.isActive ? "default" : "secondary"}>
                {user.isActive ? "Active" : "Inactive"}
              </Badge>
              <DetailRow label="Name" value={user.name} />
              <DetailRow label="Email" value={user.email} />
              <DetailRow label="Role" value={label(user.role)} />
              <DetailRow label="Created" value={formatDate(user.createdAt)} />
              <DetailRow label="Updated" value={formatDate(user.updatedAt)} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <ShieldCheck className="size-4 text-teal-700" />
                Access Control
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={updateUserRoleStatusAction} className="grid gap-4">
                <input name="userId" type="hidden" value={user.id} />
                <label className="grid gap-2 text-sm font-medium">
                  Role
                  <select
                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                    defaultValue={user.role}
                    name="role"
                  >
                    {roleOptions.map((role) => (
                      <option key={role} value={role}>
                        {label(role)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="grid gap-2 text-sm font-medium">
                  Status
                  <select
                    className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
                    defaultValue={String(user.isActive)}
                    name="isActive"
                  >
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                  </select>
                </label>
                <Button type="submit">
                  <Save />
                  Save Access
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <KeyRound className="size-4 text-amber-600" />
                Reset Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form action={resetUserPasswordAction} className="grid gap-4">
                <input name="userId" type="hidden" value={user.id} />
                <Input
                  minLength={8}
                  name="password"
                  placeholder="New temporary password"
                  required
                  type="password"
                />
                <Button type="submit" variant="outline">
                  <KeyRound />
                  Reset Password
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Role Permissions</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3">
              {rolePermissions[user.role].map((permission) => (
                <div className="rounded-md border p-3 text-sm" key={permission}>
                  {permission}
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Assigned Work</CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 text-sm">
              <DetailRow label="Owned Clients" value={String(user.clients.length)} />
              <DetailRow
                label="Managed Projects"
                value={String(user.managedProjects.length)}
              />
              <DetailRow label="Assigned Tasks" value={String(user.assignedTasks.length)} />
              <DetailRow label="Follow-ups" value={String(user.followUps.length)} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {user.activities.map((activity) => (
                <div className="rounded-md border p-3 text-sm" key={activity.id}>
                  <p className="font-medium">
                    {label(activity.action)} {activity.entity}
                  </p>
                  <p className="text-muted-foreground">
                    {formatDate(activity.createdAt)}
                  </p>
                </div>
              ))}
              {!user.activities.length ? (
                <p className="text-sm text-muted-foreground">
                  No activity recorded for this user.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
