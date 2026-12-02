import { money } from "@/lib/billing";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { formatDate, getInvoicesForList, label } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const invoices = await getInvoicesForList();

  return csvResponse(
    "invoices.csv",
    toCsv(
      invoices.map((invoice) => ({
        invoiceNo: invoice.invoiceNo,
        client: invoice.client.name,
        date: formatDate(invoice.invoiceDate),
        total: money(invoice.total),
        paid: money(invoice.paidAmount),
        balance: money(invoice.balance),
        status: label(invoice.status),
      })),
    ),
  );
}
