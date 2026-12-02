import { notFound } from "next/navigation";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getVendorDetail, label } from "@/lib/queries";

type VendorDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function VendorDetailPage({ params }: VendorDetailPageProps) {
  const { id } = await params;
  const vendor = await getVendorDetail(id);

  if (!vendor) {
    notFound();
  }

  return (
    <AppShell active="Vendors">
      <PageHeading
        title={vendor.name}
        description="Vendor profile, bills, payments, and delivery activity."
      />
      <div className="flex flex-wrap gap-2">
        <Button asChild>
          <Link href="/vendors/tasks/new">Assign Task</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/vendors/bills/new">Add Bill</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/vendors/payments/new">Pay Vendor</Link>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Vendor Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
          <Badge className="w-fit" variant="secondary">
            {label(vendor.status)}
          </Badge>
          <DetailRow label="Contact" value={vendor.contactName} />
          <DetailRow label="Phone" value={vendor.phone} />
          <DetailRow label="Email" value={vendor.email} />
          <DetailRow label="Service Type" value={vendor.serviceType} />
          <DetailRow label="Payment Terms" value={vendor.paymentTerms} />
          <DetailRow label="Tasks" value={String(vendor.tasks.length)} />
          <DetailRow label="Bills" value={String(vendor.bills.length)} />
          <DetailRow label="Payments" value={String(vendor.payments.length)} />
          <DetailRow label="Remarks" value={vendor.remarks} />
        </CardContent>
      </Card>
    </AppShell>
  );
}
