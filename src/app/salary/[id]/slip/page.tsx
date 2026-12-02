import { notFound } from "next/navigation";

import { SalarySlip } from "@/components/salary-slip";
import { requireUser } from "@/lib/auth";
import { getSalaryRecordDetail } from "@/lib/queries";

type SalarySlipPageProps = {
  params: Promise<{ id: string }>;
};

export default async function SalarySlipPage({ params }: SalarySlipPageProps) {
  await requireUser();
  const { id } = await params;
  const record = await getSalaryRecordDetail(id);

  if (!record) {
    notFound();
  }

  return (
    <main className="bg-zinc-100 p-6 print:bg-white print:p-0">
      <div className="mb-4 flex justify-end print:hidden">
        <div className="rounded-md bg-teal-700 px-4 py-2 text-sm font-medium text-white">
          Use browser print to save PDF
        </div>
      </div>
      <SalarySlip record={record} />
    </main>
  );
}
