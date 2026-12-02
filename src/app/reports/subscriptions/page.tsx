import { Repeat } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getSubscriptionsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SubscriptionReportPage() {
  const subscriptions = await getSubscriptionsForList();
  const active = subscriptions.filter((item) => item.status === "ACTIVE");
  const recurringRevenue = active.reduce(
    (sum, item) => sum + Number(item.amount),
    0,
  );

  return (
    <AppShell active="Reports">
      <PageHeading
        title="Recurring Revenue"
        description="Active subscriptions, renewal dates, and recurring billing value."
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Repeat className="size-4 text-teal-700" />
            Subscription Revenue
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-md border p-4">
              <p className="text-sm text-muted-foreground">Active</p>
              <p className="text-2xl font-semibold">{active.length}</p>
            </div>
            <div className="rounded-md border p-4">
              <p className="text-sm text-muted-foreground">Recurring Value</p>
              <p className="text-2xl font-semibold">₹{money(recurringRevenue)}</p>
            </div>
            <div className="rounded-md border p-4">
              <p className="text-sm text-muted-foreground">Total Records</p>
              <p className="text-2xl font-semibold">{subscriptions.length}</p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="border-b text-left text-muted-foreground">
                <tr>
                  <th className="py-3 font-medium">Service</th>
                  <th className="py-3 font-medium">Client</th>
                  <th className="py-3 font-medium">Frequency</th>
                  <th className="py-3 font-medium">Amount</th>
                  <th className="py-3 font-medium">Renewal</th>
                  <th className="py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {subscriptions.map((subscription) => (
                  <tr key={subscription.id}>
                    <td className="py-4 font-medium">{subscription.serviceName}</td>
                    <td className="py-4">{subscription.client.name}</td>
                    <td className="py-4">{label(subscription.frequency)}</td>
                    <td className="py-4">₹{money(subscription.amount)}</td>
                    <td className="py-4">{formatDate(subscription.renewalDate)}</td>
                    <td className="py-4">
                      <Badge variant="secondary">
                        {label(subscription.status)}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </AppShell>
  );
}
