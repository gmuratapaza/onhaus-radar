export function SimilarityBar({ label, value }: { label: string; value: number | string | null }) {
  const pct = value != null ? Math.round(Number(value) * 100) : null;
  return (
    <div>
      <div className="flex items-center justify-between text-xs">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{pct != null ? `${pct}%` : "—"}</span>
      </div>
      <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-viz-onhaus" style={{ width: `${pct ?? 0}%` }} />
      </div>
    </div>
  );
}
