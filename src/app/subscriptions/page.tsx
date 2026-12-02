import { Plus, Repeat } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import {
  formatDate,
  getSubscriptionDashboard,
  getSubscriptionsForList,
  label,
} from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SubscriptionsPage() {
  const [subscriptions, dashboard] = await Promise.all([
    getSubscriptionsForList(),
    getSubscriptionDashboard(),
  ]);

  return (
    <AppShell active="Subscriptions">
      <PageHeading
        title="Subscriptions"
        description="Recurring services, renewals, and auto-invoice workflow."
        action={{ label: "Subscription", icon: <Plus />, href: "/subscriptions/new" }}
      />

      <div className="flex flex-wrap gap-2">
        <Button asChild variant="outline">
          <Link href="/subscriptions/plans">Plans</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/reports/subscriptions">Recurring Revenue</Link>
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Active Subscriptions</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.activeCount}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Renewing in 30 Days</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            {dashboard.expiringCount}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Recurring Revenue</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(dashboard.recurringRevenue)}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Repeat className="size-4 text-teal-700" />
            Subscription Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Service</th>
                <th className="py-3 font-medium">Client</th>
                <th className="py-3 font-medium">Frequency</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Renewal</th>
                <th className="py-3 font-medium">Invoices</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {subscriptions.map((subscription) => (
                <tr key={subscription.id}>
                  <td className="py-4 font-medium">
                    <Link
                      className="hover:text-teal-700"
                      href={`/subscriptions/${subscription.id}`}
                    >
                      {subscription.serviceName}
                    </Link>
                  </td>
                  <td className="py-4">{subscription.client.name}</td>
                  <td className="py-4">{label(subscription.frequency)}</td>
                  <td className="py-4">₹{money(subscription.amount)}</td>
                  <td className="py-4">{formatDate(subscription.renewalDate)}</td>
                  <td className="py-4">{subscription.invoices.length}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{label(subscription.status)}</Badge>
                  </td>
                </tr>
              ))}
              {!subscriptions.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={7}>
                    No subscriptions created yet.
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
