import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  FileText,
  FolderKanban,
  Handshake,
  Plus,
  Users,
} from "lucide-react";

import { AppShell } from "@/components/app-shell";
import { PageHeading } from "@/components/page-heading";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getDashboardData } from "@/lib/queries";

const statIcons = [FolderKanban, CheckCircle2, CalendarClock, CircleDollarSign];

export const dynamic = "force-dynamic";

export default async function Home() {
  const { stats, workQueue } = await getDashboardData();

  return (
    <AppShell active="Dashboard">
      <PageHeading
        title="Business Dashboard"
        description="Projects, follow-ups, invoices, and collection status."
      />
      <div className="flex gap-2 sm:hidden">
        <Button variant="outline">
          <FileText />
          Invoice
        </Button>
        <Button>
          <Users />
          Client
        </Button>
      </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              {stats.map((item, index) => {
                const Icon = statIcons[index] ?? CheckCircle2;

                return (
                <Card key={item.title}>
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">
                      {item.title}
                    </CardTitle>
                    <Icon className="size-4 text-teal-700" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-semibold">{item.value}</div>
                    <p className="text-xs text-muted-foreground">{item.note}</p>
                  </CardContent>
                </Card>
                );
              })}
            </div>

            <div className="grid gap-4 xl:grid-cols-[1.35fr_0.65fr]">
              <Card>
                <CardHeader>
                  <CardTitle>Priority Work Queue</CardTitle>
                  <CardDescription>
                    Tasks and follow-ups that need attention first.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {workQueue.map((item) => (
                    <div
                      key={item.title}
                      className="flex flex-col gap-3 rounded-md border p-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <p className="font-medium">{item.title}</p>
                      <p className="text-sm text-muted-foreground">
                          {item.meta}
                        </p>
                      </div>
                      <Badge variant="secondary">{item.status}</Badge>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Phase 1 Status</CardTitle>
                  <CardDescription>
                    Core CRM operations are now database-backed.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="mt-0.5 size-5 text-teal-700" />
                    <div>
                      <p className="font-medium">Core records enabled</p>
                      <p className="text-sm text-muted-foreground">
                        Clients, projects, tasks, and follow-ups save to PostgreSQL.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertCircle className="mt-0.5 size-5 text-amber-600" />
                    <div>
                      <p className="font-medium">Next steps</p>
                      <p className="text-sm text-muted-foreground">
                        Continue to invoicing and payment collection.
                      </p>
                    </div>
                  </div>
                  <Button className="w-full" variant="outline">
                    <Handshake />
                    Continue Phase 1
                  </Button>
                </CardContent>
              </Card>
            </div>
    </AppShell>
  );
}
