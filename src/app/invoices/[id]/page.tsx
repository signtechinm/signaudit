import { Hash, Mail, Printer, Send, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  cancelInvoiceAction,
  logInvoiceEmailAction,
  markInvoiceSentAction,
  regenerateInvoiceNumberAction,
} from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { InvoiceDocument } from "@/components/invoice-document";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/billing";
import { canManageFinance } from "@/lib/permissions";
import { formatDate, getInvoiceDetail, label } from "@/lib/queries";

type InvoiceDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvoiceDetailPage({
  params,
}: InvoiceDetailPageProps) {
  const { id } = await params;
  const [invoice, user] = await Promise.all([getInvoiceDetail(id), requireUser()]);

  if (!invoice) {
    notFound();
  }

  const canEditFinance = canManageFinance(user.role);

  return (
    <AppShell active="Invoices">
      <PageHeading
        title={invoice.invoiceNo}
        description={`${invoice.client.name} · ₹${money(invoice.total)}`}
        action={{
          label: "Print",
          icon: <Printer />,
          href: `/invoices/${invoice.id}/print`,
        }}
      />

      <div className="grid gap-4 xl:grid-cols-[0.78fr_1.22fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invoice Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant="secondary">
              {label(invoice.status)}
            </Badge>
            <DetailRow label="Client" value={invoice.client.name} />
            <DetailRow label="Project" value={invoice.project?.name} />
            <DetailRow label="Invoice Date" value={formatDate(invoice.invoiceDate)} />
            <DetailRow label="Due Date" value={formatDate(invoice.dueDate)} />
            <DetailRow label="Total" value={`₹${money(invoice.total)}`} />
            <DetailRow label="Paid" value={`₹${money(invoice.paidAmount)}`} />
            <DetailRow label="Balance" value={`₹${money(invoice.balance)}`} />
            {canEditFinance ? (
              <form action={regenerateInvoiceNumberAction}>
                <input name="invoiceId" type="hidden" value={invoice.id} />
                <Button className="w-full" type="submit" variant="outline">
                  <Hash />
                  Generate Invoice No
                </Button>
              </form>
            ) : null}
            <form action={markInvoiceSentAction}>
              <input name="invoiceId" type="hidden" value={invoice.id} />
              <Button className="w-full" type="submit" variant="outline">
                <Send />
                Mark Sent
              </Button>
            </form>
            <Button asChild>
              <Link href="/payments/new">Record Payment</Link>
            </Button>
            <form action={cancelInvoiceAction}>
              <input name="invoiceId" type="hidden" value={invoice.id} />
              <Button className="w-full" type="submit" variant="destructive">
                <XCircle />
                Cancel Invoice
              </Button>
            </form>
          </CardContent>
        </Card>

        <div className="overflow-auto rounded-lg border bg-zinc-100 p-4">
          <div className="origin-top-left scale-[0.72] sm:scale-[0.82] lg:scale-[0.74] xl:scale-[0.66]">
            <InvoiceDocument invoice={invoice} />
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Mail className="size-4 text-teal-700" />
            Email Invoice Log
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4">
          <form action={logInvoiceEmailAction} className="grid gap-3 md:grid-cols-[1fr_1fr_auto]">
            <input name="invoiceId" type="hidden" value={invoice.id} />
            <input
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
              defaultValue={invoice.client.email ?? ""}
              name="sentTo"
              placeholder="client@email.com"
              required
              type="email"
            />
            <input
              className="h-9 rounded-md border border-input bg-transparent px-3 text-sm"
              defaultValue={`Invoice ${invoice.invoiceNo} from SignTech`}
              name="subject"
              required
            />
            <Button type="submit">
              <Mail />
              Log Sent
            </Button>
          </form>
          <div className="space-y-2">
            {invoice.emailLogs.map((log) => (
              <div className="rounded-md border p-3 text-sm" key={log.id}>
                <p className="font-medium">{log.sentTo}</p>
                <p className="text-muted-foreground">{log.subject}</p>
              </div>
            ))}
            {!invoice.emailLogs.length ? (
              <p className="text-sm text-muted-foreground">
                No invoice email logged yet.
              </p>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
