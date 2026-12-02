import { AlertCircle } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getOutstandingReport, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OutstandingPage() {
  const { invoices, vendorBills } = await getOutstandingReport();

  return (
    <AppShell active="Reports">
      <PageHeading
        title="Outstanding"
        description="Client receivables and vendor payables."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertCircle className="size-4 text-teal-700" />
              Client Receivables
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {invoices.map((invoice) => (
              <div className="rounded-md border p-3" key={invoice.id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-medium">{invoice.invoiceNo}</p>
                    <p className="text-sm text-muted-foreground">
                      {invoice.client.name} · Due {formatDate(invoice.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{money(invoice.balance)}</p>
                    <Badge variant="secondary">{label(invoice.status)}</Badge>
                  </div>
                </div>
              </div>
            ))}
            {!invoices.length ? (
              <p className="text-sm text-muted-foreground">
                No client receivables pending.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Vendor Payables</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {vendorBills.map((bill) => (
              <div className="rounded-md border p-3" key={bill.id}>
                <div className="flex justify-between gap-3">
                  <div>
                    <p className="font-medium">{bill.billNo || "Vendor Bill"}</p>
                    <p className="text-sm text-muted-foreground">
                      {bill.vendor.name} · Due {formatDate(bill.dueDate)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">₹{money(bill.balance)}</p>
                    <Badge variant="secondary">{label(bill.status)}</Badge>
                  </div>
                </div>
              </div>
            ))}
            {!vendorBills.length ? (
              <p className="text-sm text-muted-foreground">
                No vendor payables pending.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
