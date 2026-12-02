import { CreditCard, Download, Filter, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

import { deletePaymentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { requireUser } from "@/lib/auth";
import { money } from "@/lib/billing";
import { canManageFinance } from "@/lib/permissions";
import { formatDate, getPaymentsForList, label } from "@/lib/queries";

export const dynamic = "force-dynamic";

type PaymentsPageProps = {
  searchParams: Promise<{
    period?: string;
    from?: string;
    to?: string;
    search?: string;
    mode?: string;
  }>;
};

const periods = [
  { value: "this-month", label: "This month" },
  { value: "last-month", label: "Last month" },
  { value: "last-3-months", label: "Last 3 months" },
  { value: "last-6-months", label: "Last 6 months" },
  { value: "last-year", label: "Last year" },
] as const;

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function periodDates(period: string, from?: string, to?: string) {
  const now = new Date();
  let start = new Date(now.getFullYear(), now.getMonth(), 1);
  let end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  if (period === "last-month") {
    start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    end = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  } else if (period === "last-3-months") {
    start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
  } else if (period === "last-6-months") {
    start = new Date(now.getFullYear(), now.getMonth() - 5, 1);
  } else if (period === "last-year") {
    start = new Date(now.getFullYear() - 1, 0, 1);
    end = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
  } else if (period === "custom") {
    if (from && /^\d{4}-\d{2}-\d{2}$/.test(from)) {
      const [year, month, day] = from.split("-").map(Number);
      start = new Date(year, month - 1, day);
    }
    if (to && /^\d{4}-\d{2}-\d{2}$/.test(to)) {
      const [year, month, day] = to.split("-").map(Number);
      end = new Date(year, month - 1, day, 23, 59, 59, 999);
    }
  }

  return { start, end };
}

export default async function PaymentsPage({ searchParams }: PaymentsPageProps) {
  const params = await searchParams;
  const activePeriod =
    params.period === "custom" || periods.some(({ value }) => value === params.period)
      ? (params.period ?? "this-month")
      : "this-month";
  const { start, end } = periodDates(activePeriod, params.from, params.to);
  const [allPayments, user] = await Promise.all([getPaymentsForList(), requireUser()]);
  const modes = [...new Set(allPayments.map((payment) => payment.mode))].sort();
  const search = params.search?.trim().toLowerCase() ?? "";
  const payments = allPayments.filter((payment) => {
    const paymentDate = new Date(payment.paymentDate);
    const matchesDate = paymentDate >= start && paymentDate <= end;
    const matchesMode = !params.mode || payment.mode === params.mode;
    const searchable = [
      payment.receiptNo,
      payment.client.name,
      payment.client.companyName,
      payment.invoice?.invoiceNo,
      payment.transactionRef,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return matchesDate && matchesMode && (!search || searchable.includes(search));
  });
  const canEditFinance = canManageFinance(user.role);
  const totalCollected = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0,
  );
  const linkedPayments = payments.filter((payment) => payment.invoice).length;

  return (
    <AppShell active="Income">
      <PageHeading
        title="Payments"
        description="Record collections and update invoice balances."
        action={
          canEditFinance
            ? { label: "Payment", icon: <Plus />, href: "/payments/new" }
            : undefined
        }
      />
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Collections</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">
            ₹{money(totalCollected)}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Receipts</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{payments.length}</CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Invoice Linked</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-semibold">{linkedPayments}</CardContent>
        </Card>
      </div>

      <div className="flex justify-end gap-2">
        {canEditFinance ? (
          <Button asChild>
            <Link href="/payments/new">
              <Plus />
              New Payment
            </Link>
          </Button>
        ) : null}
        <Button asChild variant="outline">
          <Link href="/payments/export">
            <Download />
            Export CSV
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="space-y-4">
            <CardTitle className="flex items-center gap-2 text-base">
              <CreditCard className="size-4 text-teal-700" />
              Payment Register
            </CardTitle>
            <div className="flex flex-wrap gap-2">
              {periods.map((period) => (
                <Button
                  asChild
                  key={period.value}
                  size="sm"
                  variant={activePeriod === period.value ? "default" : "outline"}
                >
                  <Link href={`/payments?period=${period.value}`}>{period.label}</Link>
                </Button>
              ))}
            </div>
            <form
              className="grid gap-3 rounded-lg border bg-muted/30 p-4 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_auto_auto]"
              method="get"
            >
              <input name="period" type="hidden" value="custom" />
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Search</span>
                <Input
                  defaultValue={params.search}
                  name="search"
                  placeholder="Receipt, client, invoice or reference"
                />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">From date</span>
                <Input defaultValue={dateInputValue(start)} name="from" type="date" />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">To date</span>
                <Input defaultValue={dateInputValue(end)} name="to" type="date" />
              </label>
              <label className="space-y-1.5 text-sm">
                <span className="font-medium">Payment mode</span>
                <select
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 text-sm"
                  defaultValue={params.mode ?? ""}
                  name="mode"
                >
                  <option value="">All modes</option>
                  {modes.map((mode) => (
                    <option key={mode} value={mode}>{label(mode)}</option>
                  ))}
                </select>
              </label>
              <div className="flex items-end">
                <Button className="w-full" type="submit">
                  <Filter />
                  Apply
                </Button>
              </div>
              <div className="flex items-end">
                <Button asChild className="w-full" variant="outline">
                  <Link href="/payments">Reset</Link>
                </Button>
              </div>
            </form>
          </div>
        </CardHeader>
        <CardContent className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="py-3 pr-4 font-medium">Receipt</th>
                <th className="py-3 pr-4 font-medium">Client</th>
                <th className="py-3 pr-4 font-medium">Invoice</th>
                <th className="py-3 pr-4 font-medium">Date</th>
                <th className="py-3 pr-4 font-medium">Amount</th>
                <th className="py-3 pr-4 font-medium">Mode</th>
                {canEditFinance ? (
                  <th className="sticky right-0 bg-card py-3 pl-4 text-right font-medium">
                    Actions
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y">
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="py-4 pr-4 font-medium">{payment.receiptNo}</td>
                  <td className="py-4 pr-4">{payment.client.name}</td>
                  <td className="py-4 pr-4">{payment.invoice?.invoiceNo ?? "-"}</td>
                  <td className="py-4 pr-4">{formatDate(payment.paymentDate)}</td>
                  <td className="py-4 pr-4">₹{money(payment.amount)}</td>
                  <td className="py-4 pr-4">
                    <Badge variant="secondary">{label(payment.mode)}</Badge>
                  </td>
                  {canEditFinance ? (
                    <td className="sticky right-0 bg-card py-4 pl-4">
                      <div className="flex justify-end gap-2">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/payments/${payment.id}/edit`}>
                            <Pencil />
                            Edit
                          </Link>
                        </Button>
                        <form action={deletePaymentAction}>
                          <input name="id" type="hidden" value={payment.id} />
                          <Button size="sm" type="submit" variant="destructive">
                            <Trash2 />
                            Delete
                          </Button>
                        </form>
                      </div>
                    </td>
                  ) : null}
                </tr>
              ))}
              {!payments.length ? (
                <tr>
                  <td
                    className="py-8 text-muted-foreground"
                    colSpan={canEditFinance ? 7 : 6}
                  >
                    No payments recorded yet.
                  </td>
                </tr>
              ) : null}
            </tbody>
            <tfoot className="border-t-2 bg-muted/40 font-semibold">
              <tr>
                <td className="py-4 pr-4" colSpan={4}>
                  Total ({payments.length} {payments.length === 1 ? "payment" : "payments"})
                </td>
                <td className="py-4 pr-4 text-base">₹{money(totalCollected)}</td>
                <td className="py-4 pr-4" />
                {canEditFinance ? <td className="sticky right-0 bg-muted py-4 pl-4" /> : null}
              </tr>
            </tfoot>
          </table>
        </CardContent>
      </Card>
    </AppShell>
  );
}
