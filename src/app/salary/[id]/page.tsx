import { Printer, Save } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { createSalaryPaymentAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { SelectField, FormField, TextareaField } from "@/components/form-field";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getSalaryRecordDetail, label } from "@/lib/queries";

type SalaryDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SalaryDetailPage({ params }: SalaryDetailPageProps) {
  const { id } = await params;
  const record = await getSalaryRecordDetail(id);

  if (!record) {
    notFound();
  }

  return (
    <AppShell active="Salary">
      <PageHeading
        title={`${record.employee.name} Salary`}
        description={`${record.salaryMonth} · Net ₹${money(record.netPayable)}`}
        action={{ label: "Slip", icon: <Printer />, href: `/salary/${record.id}/slip` }}
      />

      <div className="grid gap-4 xl:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Salary Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant="secondary">
              {label(record.status)}
            </Badge>
            <DetailRow label="Employee" value={record.employee.name} />
            <DetailRow label="Month" value={record.salaryMonth} />
            <DetailRow label="Base" value={`₹${money(record.baseSalary)}`} />
            <DetailRow label="Allowances" value={`₹${money(record.allowances)}`} />
            <DetailRow label="Deductions" value={`₹${money(record.deductions)}`} />
            <DetailRow label="Advance" value={`₹${money(record.advance)}`} />
            <DetailRow label="Net Payable" value={`₹${money(record.netPayable)}`} />
            <DetailRow label="Paid" value={`₹${money(record.paidAmount)}`} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Record Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <form action={createSalaryPaymentAction} className="grid gap-4">
              <input name="salaryRecordId" type="hidden" value={record.id} />
              <div className="grid gap-4 md:grid-cols-2">
                <FormField label="Payment Date" name="paymentDate" required type="date" />
                <FormField label="Amount" name="amount" required type="number" />
                <SelectField
                  label="Mode"
                  name="mode"
                  options={[
                    { label: "UPI", value: "UPI" },
                    { label: "Bank transfer", value: "BANK_TRANSFER" },
                    { label: "Cash", value: "CASH" },
                    { label: "Card", value: "CARD" },
                    { label: "Cheque", value: "CHEQUE" },
                    { label: "Gateway", value: "GATEWAY" },
                  ]}
                />
                <FormField label="Transaction Reference" name="transactionRef" />
              </div>
              <TextareaField label="Notes" name="notes" />
              <Button type="submit">
                <Save />
                Save Payment
              </Button>
            </form>

            <div className="mt-6 space-y-2">
              {record.payments.map((payment) => (
                <div className="rounded-md border p-3 text-sm" key={payment.id}>
                  <p className="font-medium">₹{money(payment.amount)}</p>
                  <p className="text-muted-foreground">
                    {formatDate(payment.paymentDate)} · {label(payment.mode)}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}
