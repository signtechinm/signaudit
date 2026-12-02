import { money } from "@/lib/billing";
import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { getProfitLossReport } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const report = await getProfitLossReport();

  return csvResponse(
    "profit-loss.csv",
    toCsv([
      { item: "Revenue", amount: money(report.revenue) },
      { item: "Operating Expenses", amount: money(report.operatingExpenses) },
      { item: "Vendor Payments", amount: money(report.vendorPayments) },
      { item: "Manual Expenses", amount: money(report.manualExpenses) },
      { item: "Profit", amount: money(report.profit) },
    ]),
  );
}
