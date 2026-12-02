import { money } from "@/lib/billing";
import { requireUser } from "@/lib/auth";
import { csvResponse, toCsv } from "@/lib/csv";
import {
  formatDate,
  getBusinessDocumentsForList,
  label,
} from "@/lib/queries";

export async function GET() {
  await requireUser();
  const documents = await getBusinessDocumentsForList();

  return csvResponse(
    "documents.csv",
    toCsv(
      documents.map((document) => ({
        documentNo: document.documentNo,
        type: label(document.type),
        title: document.title,
        client: document.client.name,
        project: document.project?.name ?? "",
        date: formatDate(document.documentDate),
        validUntil: formatDate(document.validUntil),
        subtotal: money(document.subtotal),
        discount: money(document.discount),
        tax: money(document.tax),
        total: money(document.total),
        status: label(document.status),
      })),
    ),
  );
}
