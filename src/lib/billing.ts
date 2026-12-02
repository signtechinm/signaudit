import { prisma } from "@/lib/prisma";

export function money(value: unknown) {
  const amount = Number(value ?? 0);

  return new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 2,
    minimumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

export async function nextInvoiceNumber() {
  const year = String(new Date().getFullYear()).slice(-2);
  const prefix = `ST-${year}-`;
  const [summary] = await prisma.$queryRaw<Array<{ count: number }>>`
    SELECT COUNT(*)::int AS "count"
    FROM "Invoice"
    WHERE "invoiceNo" LIKE ${`${prefix}%`}
  `;

  return `${prefix}${String((summary?.count ?? 0) + 1).padStart(4, "0")}`;
}

export async function nextReceiptNumber() {
  const year = new Date().getFullYear();
  const prefix = `RCPT-${year}-`;
  const [summary] = await prisma.$queryRaw<Array<{ count: number }>>`
    SELECT COUNT(*)::int AS "count"
    FROM "Payment"
    WHERE "receiptNo" LIKE ${`${prefix}%`}
  `;

  return `${prefix}${String((summary?.count ?? 0) + 1).padStart(4, "0")}`;
}

export async function nextDocumentNumber(type: string) {
  const year = new Date().getFullYear();
  const prefixes: Record<string, string> = {
    QUOTATION: "QT",
    PROPOSAL: "PR",
    WORK_ORDER: "WO",
    AGREEMENT: "AG",
    LETTER: "LT",
  };
  const prefix = `${prefixes[type] ?? "DOC"}-${year}-`;
  const count = await prisma.businessDocument.count({
    where: { documentNo: { startsWith: prefix } },
  });

  return `${prefix}${String(count + 1).padStart(4, "0")}`;
}
