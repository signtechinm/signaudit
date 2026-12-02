import { csvResponse, toCsv } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { getVendorsForList, label } from "@/lib/queries";

export async function GET() {
  await requireUser();
  const vendors = await getVendorsForList();

  return csvResponse(
    "vendors.csv",
    toCsv(
      vendors.map((vendor) => ({
        name: vendor.name,
        contact: vendor.contactName ?? "",
        phone: vendor.phone ?? "",
        serviceType: vendor.serviceType ?? "",
        status: label(vendor.status),
        tasks: vendor.tasks.length,
        bills: vendor.bills.length,
      })),
    ),
  );
}
