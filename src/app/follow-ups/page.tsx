import { CalendarClock, Plus } from "lucide-react";
import Link from "next/link";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getFollowUpsForList } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function FollowUpsPage() {
  const followUps = await getFollowUpsForList();

  return (
    <AppShell active="Follow-ups">
      <PageHeading
        title="Follow-ups"
        description="Daily client contact schedule and next actions."
        action={{ label: "Follow-up", icon: <Plus />, href: "/follow-ups/new" }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <CalendarClock className="size-4 text-teal-700" />
            Today
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {followUps.map((item) => (
            <div
              key={`${item.client}-${item.time}`}
              className="grid gap-3 rounded-md border p-4 md:grid-cols-[100px_1fr_120px_120px]"
            >
              <p className="font-medium">{item.time}</p>
              <div>
                <p className="font-medium">
                  {item.id.startsWith("sample-") ? (
                    item.client
                  ) : (
                    <Link className="hover:text-teal-700" href={`/follow-ups/${item.id}`}>
                      {item.client}
                    </Link>
                  )}
                </p>
                <p className="text-sm text-muted-foreground">{item.note}</p>
              </div>
              <Badge className="w-fit" variant="secondary">
                {item.type}
              </Badge>
              <p className="text-sm text-muted-foreground">{item.owner}</p>
            </div>
          ))}
        </CardContent>
      </Card>
    </AppShell>
  );
}
