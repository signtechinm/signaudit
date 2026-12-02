import { DocumentLetterhead } from "@/components/document-letterhead";
import { money } from "@/lib/billing";
import { formatDate, label } from "@/lib/queries";

type BusinessDocumentPrintProps = {
  document: {
    documentNo: string;
    type: string;
    title: string;
    subject?: string | null;
    documentDate: Date;
    validUntil?: Date | null;
    subtotal: unknown;
    discount: unknown;
    tax: unknown;
    total: unknown;
    terms?: string | null;
    notes?: string | null;
    client: {
      name: string;
      companyName?: string | null;
      phone?: string | null;
      email?: string | null;
      address?: string | null;
    };
    project?: {
      name: string;
    } | null;
    items: Array<{
      id: string;
      description: string;
      quantity: unknown;
      rate: unknown;
      amount: unknown;
    }>;
  };
};

export function BusinessDocumentPrint({ document }: BusinessDocumentPrintProps) {
  return (
    <DocumentLetterhead title={label(document.type)}>
      <div className="grid gap-8 text-[16px] md:grid-cols-[1fr_0.8fr]">
        <div className="space-y-1">
          <p className="font-bold">To:</p>
          <p className="font-bold">
            {document.client.companyName || document.client.name}
          </p>
          {document.client.phone ? <p>{document.client.phone}</p> : null}
          {document.client.email ? <p>{document.client.email}</p> : null}
          {document.client.address ? <p>{document.client.address}</p> : null}
        </div>
        <div className="space-y-1">
          <p>
            <span className="font-bold">Document No:</span>{" "}
            {document.documentNo}
          </p>
          <p>
            <span className="font-bold">Date:</span>{" "}
            {formatDate(document.documentDate)}
          </p>
          {document.validUntil ? (
            <p>
              <span className="font-bold">Valid Until:</span>{" "}
              {formatDate(document.validUntil)}
            </p>
          ) : null}
          {document.project ? (
            <p>
              <span className="font-bold">Project:</span> {document.project.name}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-10 text-[17px]">
        <p className="text-lg font-bold">{document.title}</p>
        {document.subject ? <p className="mt-2">{document.subject}</p> : null}
      </div>

      <table className="mt-8 w-full border-[2px] border-black text-[15px]">
        <thead>
          <tr className="border-b border-zinc-500">
            <th className="border-r border-zinc-400 px-2 py-3 text-left">
              Description
            </th>
            <th className="border-r border-zinc-400 px-2 py-3 text-right">
              Qty
            </th>
            <th className="border-r border-zinc-400 px-2 py-3 text-right">
              Rate
            </th>
            <th className="px-2 py-3 text-right">Amount</th>
          </tr>
        </thead>
        <tbody>
          {document.items.map((item) => (
            <tr className="border-b border-zinc-300" key={item.id}>
              <td className="border-r border-zinc-400 px-2 py-3">
                {item.description}
              </td>
              <td className="border-r border-zinc-400 px-2 py-3 text-right">
                {money(item.quantity)}
              </td>
              <td className="border-r border-zinc-400 px-2 py-3 text-right">
                {money(item.rate)}
              </td>
              <td className="px-2 py-3 text-right">{money(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td className="border-r border-zinc-400 px-2 py-3 font-bold" colSpan={3}>
              Subtotal
            </td>
            <td className="px-2 py-3 text-right font-bold">
              {money(document.subtotal)}
            </td>
          </tr>
          <tr>
            <td className="border-r border-zinc-400 px-2 py-3" colSpan={3}>
              Discount
            </td>
            <td className="px-2 py-3 text-right">{money(document.discount)}</td>
          </tr>
          <tr>
            <td className="border-r border-zinc-400 px-2 py-3" colSpan={3}>
              Tax
            </td>
            <td className="px-2 py-3 text-right">{money(document.tax)}</td>
          </tr>
          <tr>
            <td className="border-r border-zinc-400 px-2 py-3 text-lg font-bold" colSpan={3}>
              Total
            </td>
            <td className="px-2 py-3 text-right text-lg font-bold">
              {money(document.total)}
            </td>
          </tr>
        </tbody>
      </table>

      {document.terms ? (
        <div className="mt-10 whitespace-pre-line text-[15px] leading-relaxed">
          <p className="font-bold underline">Terms</p>
          <p className="mt-2">{document.terms}</p>
        </div>
      ) : null}

      {document.notes ? (
        <div className="mt-6 whitespace-pre-line text-[15px] leading-relaxed">
          <p className="font-bold underline">Notes</p>
          <p className="mt-2">{document.notes}</p>
        </div>
      ) : null}

      <div className="mt-14 grid grid-cols-2 gap-8 text-center text-[15px]">
        <div className="border-t border-black pt-3">Prepared By</div>
        <div className="border-t border-black pt-3">Accepted By</div>
      </div>
    </DocumentLetterhead>
  );
}
