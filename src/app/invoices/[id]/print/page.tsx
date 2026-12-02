import { notFound } from "next/navigation";

import { InvoiceDocument } from "@/components/invoice-document";
import { requireUser } from "@/lib/auth";
import { getInvoiceDetail } from "@/lib/queries";

type InvoicePrintPageProps = {
  params: Promise<{ id: string }>;
};

export default async function InvoicePrintPage({ params }: InvoicePrintPageProps) {
  await requireUser();
  const { id } = await params;
  const invoice = await getInvoiceDetail(id);

  if (!invoice) {
    notFound();
  }

  return (
    <main className="bg-zinc-100 p-6 print:bg-white print:p-0">
      <div className="mb-4 flex justify-end print:hidden">
        <div className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">
          Use browser print to save PDF
        </div>
      </div>
      <InvoiceDocument invoice={invoice} />
    </main>
  );
}
