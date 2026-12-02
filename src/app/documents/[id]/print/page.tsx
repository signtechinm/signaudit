import { notFound } from "next/navigation";

import { BusinessDocumentPrint } from "@/components/business-document-print";
import { requireUser } from "@/lib/auth";
import { getBusinessDocumentDetail } from "@/lib/queries";

type DocumentPrintPageProps = {
  params: Promise<{ id: string }>;
};

export default async function DocumentPrintPage({
  params,
}: DocumentPrintPageProps) {
  await requireUser();
  const { id } = await params;
  const document = await getBusinessDocumentDetail(id);

  if (!document) {
    notFound();
  }

  return (
    <main className="bg-zinc-100 p-6 print:bg-white print:p-0">
      <div className="mb-4 flex justify-end print:hidden">
        <div className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">
          Use browser print to save PDF
        </div>
      </div>
      <BusinessDocumentPrint document={document} />
    </main>
  );
}
