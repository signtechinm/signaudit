import { money } from "@/lib/billing";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { formatDate, getPaymentsForList, label } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const payments = await getPaymentsForList();

  return csvResponse(
    "payments.csv",
    toCsv(
      payments.map((payment) => ({
        receiptNo: payment.receiptNo,
        client: payment.client.name,
        invoice: payment.invoice?.invoiceNo ?? "",
        date: formatDate(payment.paymentDate),
        amount: money(payment.amount),
        mode: label(payment.mode),
      })),
    ),
  );
}
