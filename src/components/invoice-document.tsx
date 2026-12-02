import { DocumentLetterhead } from "@/components/document-letterhead";
import { money } from "@/lib/billing";
import { formatDate } from "@/lib/queries";

type InvoiceDocumentProps = {
  invoice: {
    invoiceNo: string;
    invoiceDate: Date;
    total: unknown;
    client: {
      name: string;
      companyName?: string | null;
    };
    items: Array<{
      id: string;
      description: string;
      amount: unknown;
    }>;
  };
};

export function InvoiceDocument({ invoice }: InvoiceDocumentProps) {
  return (
    <DocumentLetterhead title="Invoice">
      <div className="ml-16 max-w-sm text-[17px] leading-tight">
        <p className="font-bold">Bill to:</p>
        <p>
          <span className="font-bold">Client Name:</span>{" "}
          {invoice.client.companyName || invoice.client.name}
        </p>
        <p>
          <span className="font-bold">Date:</span>{" "}
          {formatDate(invoice.invoiceDate)}
        </p>
        <p>
          <span className="font-bold">Invoice No:</span> {invoice.invoiceNo}
        </p>
      </div>

      <table className="mx-auto mt-8 w-[76%] border-[3px] border-black text-[17px]">
        <thead>
          <tr className="border-b border-zinc-400">
            <th className="border-r border-zinc-400 py-3 text-center font-bold">
              Service
            </th>
            <th className="py-3 text-center font-bold">Amount (INR)</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr className="border-b border-zinc-300" key={item.id}>
              <td className="border-r border-zinc-400 px-2 py-3">
                {item.description}
              </td>
              <td className="px-2 py-3 text-right">{money(item.amount)}</td>
            </tr>
          ))}
          <tr>
            <td className="border-r border-zinc-400 px-2 py-3 font-bold">
              Total Amount
            </td>
            <td className="px-2 py-3 text-right font-bold">
              {money(invoice.total)}
            </td>
          </tr>
        </tbody>
      </table>

      <div className="ml-16 mt-10 max-w-md text-[17px] leading-normal">
        <p className="font-bold underline">Pay Through</p>
        <p className="mt-5">UPI : shafeekes999-1@okhdfcbank</p>
        <p className="mt-5 underline">Bank Account Details:</p>
        <p>SHAFEEK ES</p>
        <p>South Indian bank (peringottukara 0068)</p>
        <p>acc no. 0068053000010848</p>
        <p>ifsc : SIBL0000068</p>
      </div>
    </DocumentLetterhead>
  );
}
