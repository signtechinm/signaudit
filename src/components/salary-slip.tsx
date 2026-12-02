import { DocumentLetterhead } from "@/components/document-letterhead";
import { money } from "@/lib/billing";

type SalarySlipProps = {
  record: {
    salaryMonth: string;
    baseSalary: unknown;
    allowances: unknown;
    deductions: unknown;
    advance: unknown;
    netPayable: unknown;
    paidAmount: unknown;
    employee: {
      name: string;
      role?: string | null;
      bankName?: string | null;
      bankAccountNo?: string | null;
    };
  };
};

export function SalarySlip({ record }: SalarySlipProps) {
  return (
    <DocumentLetterhead title="Salary Slip">
      <div className="mx-auto w-[76%] space-y-6 text-[16px]">
        <div className="grid grid-cols-2 gap-3">
          <p>
            <span className="font-bold">Employee:</span> {record.employee.name}
          </p>
          <p>
            <span className="font-bold">Month:</span> {record.salaryMonth}
          </p>
          <p>
            <span className="font-bold">Role:</span>{" "}
            {record.employee.role || "Not added"}
          </p>
          <p>
            <span className="font-bold">Bank:</span>{" "}
            {record.employee.bankName || "Not added"}
          </p>
        </div>

        <table className="w-full border-[3px] border-black">
          <tbody>
            {[
              ["Base Salary", record.baseSalary],
              ["Allowances", record.allowances],
              ["Deductions", record.deductions],
              ["Advance", record.advance],
              ["Net Payable", record.netPayable],
              ["Paid Amount", record.paidAmount],
            ].map(([label, value]) => (
              <tr className="border-b border-zinc-300" key={String(label)}>
                <td className="border-r border-zinc-400 px-3 py-3 font-bold">
                  {String(label)}
                </td>
                <td className="px-3 py-3 text-right">₹{money(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DocumentLetterhead>
  );
}
