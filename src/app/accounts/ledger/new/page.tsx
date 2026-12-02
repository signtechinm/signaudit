import { ArrowLeft, Save } from "lucide-react";
import Link from "next/link";

import { createAccountTransactionAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { FormField, SelectField, TextareaField } from "@/components/form-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function NewLedgerTransactionPage() {
  return (
    <AppShell active="Accounts">
      <PageHeading
        title="Add Ledger Transaction"
        description="Record manual account movements and adjustments."
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Transaction Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createAccountTransactionAction} className="grid gap-5">
            <div className="grid gap-4 md:grid-cols-2">
              <FormField label="Account Name" name="accountName" required />
              <FormField label="Category" name="categoryName" />
              <FormField label="Date" name="transactionDate" required type="date" />
              <FormField label="Title" name="title" required />
              <FormField label="Amount" name="amount" required type="number" />
              <SelectField
                label="Type"
                name="type"
                options={[
                  { label: "Income", value: "INCOME" },
                  { label: "Expense", value: "EXPENSE" },
                  { label: "Transfer", value: "TRANSFER" },
                  { label: "Adjustment", value: "ADJUSTMENT" },
                ]}
              />
            </div>
            <TextareaField label="Notes" name="notes" />
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button asChild variant="outline">
                <Link href="/accounts">
                  <ArrowLeft />
                  Back
                </Link>
              </Button>
              <Button type="submit">
                <Save />
                Save Transaction
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </AppShell>
  );
}
