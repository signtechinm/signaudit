import { money } from "@/lib/billing";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { formatDate, getAccountTransactionsForList, label } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const transactions = await getAccountTransactionsForList();

  return csvResponse(
    "account-ledger.csv",
    toCsv(
      transactions.map((transaction) => ({
        date: formatDate(transaction.transactionDate),
        title: transaction.title,
        account: transaction.account.name,
        category: transaction.category?.name ?? "",
        type: label(transaction.type),
        amount: money(transaction.amount),
      })),
    ),
  );
}
