import { FileText, Pause, XCircle } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  cancelSubscriptionAction,
  generateSubscriptionInvoiceAction,
  pauseSubscriptionAction,
} from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getSubscriptionDetail, label } from "@/lib/queries";

type SubscriptionDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SubscriptionDetailPage({
  params,
}: SubscriptionDetailPageProps) {
  const { id } = await params;
  const subscription = await getSubscriptionDetail(id);

  if (!subscription) {
    notFound();
  }

  return (
    <AppShell active="Subscriptions">
      <PageHeading
        title={subscription.serviceName}
        description={`${subscription.client.name} · ₹${money(subscription.amount)}`}
      />

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Subscription Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant="secondary">
              {label(subscription.status)}
            </Badge>
            <DetailRow label="Client" value={subscription.client.name} />
            <DetailRow label="Plan" value={subscription.plan?.name} />
            <DetailRow label="Frequency" value={label(subscription.frequency)} />
            <DetailRow label="Amount" value={`₹${money(subscription.amount)}`} />
            <DetailRow label="Start Date" value={formatDate(subscription.startDate)} />
            <DetailRow label="Renewal Date" value={formatDate(subscription.renewalDate)} />
            <DetailRow
              label="Auto Invoice"
              value={subscription.autoInvoiceEnabled ? "Enabled" : "Disabled"}
            />
            <div className="grid gap-2">
              <form action={generateSubscriptionInvoiceAction}>
                <input name="subscriptionId" type="hidden" value={subscription.id} />
                <Button className="w-full" type="submit">
                  <FileText />
                  Generate Invoice
                </Button>
              </form>
              <form action={pauseSubscriptionAction}>
                <input name="subscriptionId" type="hidden" value={subscription.id} />
                <Button className="w-full" type="submit" variant="outline">
                  <Pause />
                  Pause
                </Button>
              </form>
              <form action={cancelSubscriptionAction}>
                <input name="subscriptionId" type="hidden" value={subscription.id} />
                <Button className="w-full" type="submit" variant="destructive">
                  <XCircle />
                  Cancel
                </Button>
              </form>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Invoice History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {subscription.invoices.map((invoice) => (
              <Link
                className="block rounded-md border p-3 hover:border-teal-700"
                href={`/invoices/${invoice.id}`}
                key={invoice.id}
              >
                <p className="font-medium">{invoice.invoiceNo}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(invoice.invoiceDate)} · ₹{money(invoice.total)}
                </p>
              </Link>
            ))}
            {!subscription.invoices.length ? (
              <p className="text-sm text-muted-foreground">
                No invoices generated yet.
              </p>
            ) : null}
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
