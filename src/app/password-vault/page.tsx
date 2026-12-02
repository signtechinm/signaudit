import { KeyRound, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { adminRoles, requireRole } from "@/lib/auth";
import {
  getPasswordVaultDashboard,
  getPasswordVaultItemsForList,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function PasswordVaultPage() {
  await requireRole(adminRoles);
  const [items, dashboard] = await Promise.all([
    getPasswordVaultItemsForList(),
    getPasswordVaultDashboard(),
  ]);

  return (
    <AppShell active="Password Vault">
      <PageHeading
        title="Password Vault"
        description="Store important links, types, usernames, and encrypted passwords."
        action={{ label: "Vault Item", icon: <Plus />, href: "/password-vault/new" }}
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card><CardHeader><CardTitle className="text-sm">Total</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{dashboard.total}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Active</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{dashboard.active}</CardContent></Card>
        <Card><CardHeader><CardTitle className="text-sm">Inactive</CardTitle></CardHeader><CardContent className="text-2xl font-semibold">{dashboard.inactive}</CardContent></Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <KeyRound className="size-4 text-amber-600" />
            Vault Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Name</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Username</th>
                <th className="py-3 font-medium">Link</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {items.map((item) => (
                <tr key={item.id}>
                  <td className="py-4 font-medium">
                    <Link className="hover:text-teal-700" href={`/password-vault/${item.id}`}>
                      {item.name}
                    </Link>
                  </td>
                  <td className="py-4">{item.type || "General"}</td>
                  <td className="py-4">{item.username}</td>
                  <td className="py-4">{item.link || "No link"}</td>
                  <td className="py-4">
                    <Badge variant={item.isActive ? "default" : "secondary"}>
                      {item.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </td>
                </tr>
              ))}
              {!items.length ? (
                <tr><td className="py-8 text-muted-foreground" colSpan={5}>No vault items saved yet.</td></tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
