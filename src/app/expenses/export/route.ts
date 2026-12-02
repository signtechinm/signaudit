import { money } from "@/lib/billing";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { formatDate, getExpensesForList, label } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const expenses = await getExpensesForList();

  return csvResponse(
    "expenses.csv",
    toCsv(
      expenses.map((expense) => ({
        title: expense.title,
        category: expense.category?.name ?? "",
        project: expense.project?.name ?? "",
        date: formatDate(expense.expenseDate),
        amount: money(expense.amount),
        mode: label(expense.mode),
      })),
    ),
  );
}
