import { CheckCircle, Printer, Send, XCircle } from "lucide-react";
import { notFound } from "next/navigation";
import type React from "react";

import { updateBusinessDocumentStatusAction } from "@/app/actions";
import { AppShell } from "@/components/app-shell";
import { BusinessDocumentPrint } from "@/components/business-document-print";
import { DetailRow } from "@/components/detail-row";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { money } from "@/lib/billing";
import { formatDate, getBusinessDocumentDetail, label } from "@/lib/queries";

type DocumentDetailPageProps = {
  params: Promise<{ id: string }>;
};

function StatusButton({
  documentId,
  status,
  labelText,
  icon,
  variant = "outline",
}: {
  documentId: string;
  status: string;
  labelText: string;
  icon: React.ReactNode;
  variant?: "outline" | "default" | "destructive";
}) {
  return (
    <form action={updateBusinessDocumentStatusAction}>
      <input name="documentId" type="hidden" value={documentId} />
      <input name="status" type="hidden" value={status} />
      <Button className="w-full" type="submit" variant={variant}>
        {icon}
        {labelText}
      </Button>
    </form>
  );
}

export default async function DocumentDetailPage({
  params,
}: DocumentDetailPageProps) {
  const { id } = await params;
  const document = await getBusinessDocumentDetail(id);

  if (!document) {
    notFound();
  }

  return (
    <AppShell active="Documents">
      <PageHeading
        title={document.documentNo}
        description={`${label(document.type)} · ${document.client.name} · ₹${money(document.total)}`}
        action={{
          label: "Print",
          icon: <Printer />,
          href: `/documents/${document.id}/print`,
        }}
      />

      <div className="grid gap-4 xl:grid-cols-[0.78fr_1.22fr]">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Document Summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <Badge className="w-fit" variant="secondary">
              {label(document.status)}
            </Badge>
            <DetailRow label="Type" value={label(document.type)} />
            <DetailRow label="Client" value={document.client.name} />
            <DetailRow label="Project" value={document.project?.name} />
            <DetailRow label="Date" value={formatDate(document.documentDate)} />
            <DetailRow label="Valid Until" value={formatDate(document.validUntil)} />
            <DetailRow label="Subtotal" value={`₹${money(document.subtotal)}`} />
            <DetailRow label="Discount" value={`₹${money(document.discount)}`} />
            <DetailRow label="Tax" value={`₹${money(document.tax)}`} />
            <DetailRow label="Total" value={`₹${money(document.total)}`} />
            <StatusButton
              documentId={document.id}
              icon={<Send />}
              labelText="Mark Sent"
              status="SENT"
            />
            <StatusButton
              documentId={document.id}
              icon={<CheckCircle />}
              labelText="Mark Accepted"
              status="ACCEPTED"
            />
            <StatusButton
              documentId={document.id}
              icon={<XCircle />}
              labelText="Cancel"
              status="CANCELLED"
              variant="destructive"
            />
          </CardContent>
        </Card>

        <div className="overflow-auto rounded-lg border bg-zinc-100 p-4">
          <div className="origin-top-left scale-[0.72] sm:scale-[0.82] lg:scale-[0.74] xl:scale-[0.66]">
            <BusinessDocumentPrint document={document} />
          </div>
        </div>
      </div>
    </AppShell>
  );
}
