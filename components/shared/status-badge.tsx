import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const TONE_STYLES = {
  success: "bg-status-success/15 text-status-success",
  warning: "bg-status-warning/15 text-status-warning",
  danger: "bg-status-danger/15 text-status-danger",
  info: "bg-status-info/15 text-status-info",
  neutral: "bg-muted text-muted-foreground",
} as const;

export type StatusTone = keyof typeof TONE_STYLES;

export function StatusBadge({
  label,
  tone = "neutral",
  className,
}: {
  label: string;
  tone?: StatusTone;
  className?: string;
}) {
  return (
    <Badge variant="outline" className={cn("border-transparent", TONE_STYLES[tone], className)}>
      {label}
    </Badge>
  );
}
