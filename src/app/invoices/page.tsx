import { Download, FileText, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getInvoicesForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function InvoicesPage() {
  const invoices = await getInvoicesForList();

  return (
    <AppShell active="Invoices">
      <PageHeading
        title="Invoices"
        description="Create, print, and track client invoices."
        action={{ label: "Invoice", icon: <Plus />, href: "/invoices/new" }}
      />
      <div className="flex justify-end">
        <Button asChild variant="outline">
          <Link href="/invoices/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <FileText className="size-4 text-teal-700" />
            Invoice Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Invoice</th>
                <th className="py-3 font-medium">Client</th>
                <th className="py-3 font-medium">Date</th>
                <th className="py-3 font-medium">Total</th>
                <th className="py-3 font-medium">Balance</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {invoices.map((invoice) => (
                <tr key={invoice.id}>
                  <td className="py-4 font-medium">
                    <Link
                      className="hover:text-teal-700"
                      href={`/invoices/${invoice.id}`}
                    >
                      {invoice.invoiceNo}
                    </Link>
                  </td>
                  <td className="py-4">{invoice.client.name}</td>
                  <td className="py-4">{formatDate(invoice.invoiceDate)}</td>
                  <td className="py-4">₹{money(invoice.total)}</td>
                  <td className="py-4">₹{money(invoice.balance)}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(invoice.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!invoices.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={6}>
                    No invoices created yet.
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
