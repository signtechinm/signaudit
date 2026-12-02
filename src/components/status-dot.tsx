import { cn } from "@/lib/utils";

const colors = {
  green: "bg-teal-600",
  amber: "bg-amber-500",
  red: "bg-red-500",
  zinc: "bg-zinc-400",
};

type StatusDotProps = {
  color: keyof typeof colors;
};

export function StatusDot({ color }: StatusDotProps) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-block size-2 rounded-full", colors[color])}
    />
  );
}
