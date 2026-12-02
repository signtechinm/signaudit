import Link from "next/link";

import { Button } from "@/components/ui/button";

type PageHeadingProps = {
  title: string;
  description: string;
  action?: {
    label: string;
    icon?: React.ReactNode;
    href?: string;
  };
};

export function PageHeading({ title, description, action }: PageHeadingProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="text-2xl font-semibold tracking-normal">{title}</h1>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {action?.href ? (
        <Button asChild>
          <Link href={action.href}>
            {action.icon}
            {action.label}
          </Link>
        </Button>
      ) : action ? (
        <Button>
          {action.icon}
          {action.label}
        </Button>
      ) : null}
    </div>
  );
}
