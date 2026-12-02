import { Building2, Download, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVendorsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function VendorsPage() {
  const vendors = await getVendorsForList();

  return (
    <AppShell active="Vendors">
      <PageHeading
        title="Vendors"
        description="Partner companies, outsourced work, bills, and payments."
        action={{ label: "Vendor", icon: <Plus />, href: "/vendors/new" }}
      />
      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/vendors/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Building2 className="size-4 text-teal-700" />
            Vendor Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Vendor</th>
                <th className="py-3 font-medium">Service</th>
                <th className="py-3 font-medium">Phone</th>
                <th className="py-3 font-medium">Tasks</th>
                <th className="py-3 font-medium">Bills</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {vendors.map((vendor) => (
                <tr key={vendor.id}>
                  <td className="py-4 font-medium">
                    <Link
                      className="hover:text-teal-700"
                      href={`/vendors/${vendor.id}`}
                    >
                      {vendor.name}
                    </Link>
                  </td>
                  <td className="py-4">{vendor.serviceType ?? "-"}</td>
                  <td className="py-4">{vendor.phone ?? "-"}</td>
                  <td className="py-4">{vendor.tasks.length}</td>
                  <td className="py-4">{vendor.bills.length}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(vendor.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!vendors.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={6}>
                    No vendors registered yet.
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
