import Link from "next/link";
import {
  Bell,
  Building2,
  CalendarClock,
  ChevronDown,
  CreditCard,
  ReceiptText,
  BarChart3,
  AlarmClock,
  Landmark,
  FileText,
  Files,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  Plus,
  Search,
  Settings,
  UserCircle,
  Users,
  Repeat,
  WalletCards,
  Zap,
  KeyRound,
  LogOut,
  Tags,
} from "lucide-react";
import Image from "next/image";

import { logoutAction } from "@/app/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ThemeToggle } from "@/components/theme-toggle";
import { requireUser } from "@/lib/auth";
import { canManageUsers } from "@/lib/permissions";
import { cn } from "@/lib/utils";

type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    title: "Command",
    items: [
      { label: "Dashboard", href: "/", icon: LayoutDashboard },
      { label: "Reports", href: "/reports/profitability", icon: BarChart3 },
    ],
  },
  {
    title: "CRM & Work",
    items: [
      { label: "Clients", href: "/clients", icon: Users },
      { label: "Projects", href: "/projects", icon: FolderKanban },
      { label: "Tasks", href: "/tasks", icon: ListTodo },
      { label: "Follow-ups", href: "/follow-ups", icon: CalendarClock },
    ],
  },
  {
    title: "Finance",
    items: [
      { label: "Invoices", href: "/invoices", icon: FileText },
      { label: "Income", href: "/payments", icon: CreditCard },
      { label: "Expenses", href: "/expenses", icon: ReceiptText },
      { label: "Accounts", href: "/accounts", icon: Landmark },
      { label: "Salary", href: "/salary", icon: WalletCards },
    ],
  },
  {
    title: "Services",
    items: [
      { label: "Vendors", href: "/vendors", icon: Building2 },
      { label: "Subscriptions", href: "/subscriptions", icon: Repeat },
      { label: "Documents", href: "/documents", icon: Files },
    ],
  },
  {
    title: "Reminders",
    items: [
      { label: "Notifications", href: "/notifications", icon: Bell },
      { label: "Reminders", href: "/general-reminders", icon: AlarmClock },
      { label: "Automation", href: "/automation", icon: Zap },
    ],
  },
  {
    title: "Masters",
    items: [
      { label: "Income Categories", href: "/masters/income-categories", icon: Tags },
    ],
  },
];

const adminNavGroup: NavGroup = {
  title: "Admin",
  items: [
    { label: "Users", href: "/users", icon: Users },
    { label: "Password Vault", href: "/password-vault", icon: KeyRound },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
};

type AppShellProps = {
  children: React.ReactNode;
  active: string;
};

export async function AppShell({ children, active }: AppShellProps) {
  const user = await requireUser();
  const visibleNavGroups = canManageUsers(user.role)
    ? [...navGroups, adminNavGroup]
    : navGroups;

  return (
    <main className="min-h-screen bg-background">
      <div className="grid min-h-screen lg:grid-cols-[280px_1fr]">
        <aside className="hidden border-r bg-card lg:block">
          <div className="flex h-16 items-center border-b px-6">
            <Image
              alt="SignTech Info & Marketing"
              className="h-auto w-40 dark:rounded-sm dark:bg-white dark:p-1"
              height={47}
              priority
              src="/brand/signtech-logo.png"
              width={160}
            />
          </div>
          <nav className="h-[calc(100vh-4rem)] space-y-5 overflow-y-auto p-4">
            {visibleNavGroups.map((group) => (
              <section className="space-y-1" key={group.title}>
                <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                  {group.title}
                </p>
                {group.items.map((item) => (
                  <Button
                    key={item.href}
                    asChild
                    className={cn(
                      "h-9 w-full justify-start",
                      active !== item.label && "text-muted-foreground",
                    )}
                    variant={active === item.label ? "secondary" : "ghost"}
                  >
                    <Link href={item.href}>
                      <item.icon />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </Button>
                ))}
              </section>
            ))}
          </nav>
        </aside>

        <section className="flex min-w-0 flex-col">
          <header className="flex h-16 items-center gap-3 border-b bg-card px-4 sm:px-6">
            <Image
              alt="SignTech"
              className="h-auto w-28 rounded-sm bg-white p-1 lg:hidden"
              height={33}
              src="/brand/signtech-logo.png"
              width={112}
            />
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                className="pl-9"
                placeholder="Search clients, projects, invoices"
              />
            </div>
            <div className="ml-auto flex items-center gap-2">
              <Button asChild size="sm">
                <Link href="/tasks/new">
                  <Plus />
                  Add Task
                </Link>
              </Button>

              <Button asChild size="icon" variant="outline" aria-label="Notifications">
                <Link href="/notifications">
                  <Bell />
                </Link>
              </Button>
              <ThemeToggle />

              <details className="group relative">
                <summary
                  className={cn(
                    buttonVariants({ variant: "ghost" }),
                    "list-none px-2 [&::-webkit-details-marker]:hidden",
                  )}
                >
                  <UserCircle />
                  <span className="hidden max-w-36 truncate text-left sm:block">
                    {user.name}
                  </span>
                  <ChevronDown className="transition-transform group-open:rotate-180" />
                </summary>
                <div className="absolute right-0 z-50 mt-2 w-56 rounded-md border bg-popover p-2 text-popover-foreground shadow-lg">
                  <div className="border-b px-2 py-2">
                    <p className="truncate text-sm font-medium">{user.name}</p>
                    <p className="text-xs capitalize text-muted-foreground">
                      {user.role.toLowerCase().replaceAll("_", " ")}
                    </p>
                  </div>
                  <Link
                    className="mt-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm hover:bg-accent hover:text-accent-foreground"
                    href={`/users/${user.id}`}
                  >
                    <UserCircle className="size-4 text-muted-foreground" />
                    Profile
                  </Link>
                  <form action={logoutAction}>
                    <button
                      className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                      type="submit"
                    >
                      <LogOut className="size-4 text-muted-foreground" />
                      Logout
                    </button>
                  </form>
                </div>
              </details>
            </div>
          </header>
          <div className="space-y-6 p-4 sm:p-6">{children}</div>
        </section>
      </div>
    </main>
  );
}
