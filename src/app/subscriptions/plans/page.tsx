import { Plus, Repeat } from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { getSubscriptionPlansForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function SubscriptionPlansPage() {
  const plans = await getSubscriptionPlansForList();

  return (
    <AppShell active="Subscriptions">
      <PageHeading
        title="Subscription Plans"
        description="Reusable billing plans for recurring services."
        action={{ label: "Plan", icon: <Plus />, href: "/subscriptions/plans/new" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <Repeat className="size-4 text-teal-700" />
            Plan Register
          </CardTitle>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 font-medium">Plan</th>
                <th className="py-3 font-medium">Frequency</th>
                <th className="py-3 font-medium">Amount</th>
                <th className="py-3 font-medium">Subscriptions</th>
                <th className="py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {plans.map((plan) => (
                <tr key={plan.id}>
                  <td className="py-4 font-medium">{plan.name}</td>
                  <td className="py-4">{label(plan.frequency)}</td>
                  <td className="py-4">₹{money(plan.amount)}</td>
                  <td className="py-4">{plan.subscriptions.length}</td>
                  <td className="py-4">
                    <Badge variant="secondary">{plan.isActive ? "Active" : "Inactive"}</Badge>
                  </td>
                </tr>
              ))}
              {!plans.length ? (
                <tr>
                  <td className="py-8 text-muted-foreground" colSpan={5}>
                    No subscription plans created yet.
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
