type DetailRowProps = {
  label: string;
  value?: string | null;
};

export function DetailRow({ label, value }: DetailRowProps) {
  return (
    <div className="grid gap-1 rounded-md border p-3">
      <p className="text-xs font-medium uppercase text-muted-foreground">
        {label}
      </p>
      <p className="text-sm">{value || "Not added"}</p>
    </div>
  );
}
