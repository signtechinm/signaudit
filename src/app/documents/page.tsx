import { Download, Files, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import {
  formatDate,
  getBusinessDocumentsForList,
  getDocumentDashboard,
  label,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function DocumentsPage() {
  const [documents, dashboard] = await Promise.all([
    getBusinessDocumentsForList(),
    getDocumentDashboard(),
  ]);

  return (
    <AppShell active="Documents">
      <PageHeading
        title="Documents"
        description="Create quotations, proposals, work orders, agreements, and branded letters."
        action={{ label: "Document", icon: <Plus />, href: "/documents/new" }}
      />

      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/documents/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Total</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.total}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Sent</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.sent}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Accepted</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.accepted}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Document Value</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(dashboard.value)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Files className="size-4 text-teal-700" />
            Document Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">No</th>
                <th className="py-3 font-medium">Type</th>
                <th className="py-3 font-medium">Client</th>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Valid Until</th>
                <th className="py-3 font-medium">Total</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {documents.map((document) => (
                <tr key={document.id}>
                  <td className="py-4 font-medium">
                    <Link
                      className="hover:text-teal-700"
                      href={`/documents/${document.id}`}
                    >
                      {document.documentNo}
                    </Link>
                  </td>
                  <td className="py-4">{label(document.type)}</td>
                  <td className="py-4">{document.client.name}</td>
                  <td className="py-4">{formatDate(document.documentDate)}</td>
                  <td className="py-4">{formatDate(document.validUntil)}</td>
                  <td className="py-4">₹{money(document.total)}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(document.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!documents.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={7}>
                    No documents created yet.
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
