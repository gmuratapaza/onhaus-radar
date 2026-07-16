import { cn } from "@/lib/utils";
import type { ScoreDetailItem } from "@/lib/scoring/types";

export function ScoreBreakdown({
  score,
  details,
  compact,
}: {
  score: number;
  details: ScoreDetailItem[];
  compact?: boolean;
}) {
  const triggered = details.filter((d) => d.triggered);

  return (
    <div className={cn(!compact && "rounded-lg border border-border bg-card p-4")}>
      <div className="flex items-baseline gap-2">
        <span className="font-heading text-4xl">{score}</span>
        <span className="text-sm text-muted-foreground">/ 100</span>
      </div>
      {triggered.length === 0 ? (
        <p className="mt-2 text-xs text-muted-foreground">Nenhum critério registrado ainda.</p>
      ) : (
        <ul className="mt-3 flex flex-col gap-1.5">
          {triggered.map((item) => (
            <li key={item.key} className="flex items-start justify-between gap-3 text-sm">
              <span className="text-muted-foreground" title={item.explanation}>
                {item.label}
              </span>
              <span
                className={cn(
                  "shrink-0 font-medium tabular-nums",
                  item.direction === "positive" ? "text-status-success" : "text-status-danger",
                )}
              >
                {item.direction === "positive" ? "+" : "−"}
                {Math.abs(item.points)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
