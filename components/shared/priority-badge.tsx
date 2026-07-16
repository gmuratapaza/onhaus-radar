import { Badge } from "@/components/ui/badge";
import { OPPORTUNITY_PRIORITY_LABELS } from "@/lib/labels";
import { cn } from "@/lib/utils";

const PRIORITY_STYLES: Record<string, string> = {
  imediata: "bg-priority-imediata/15 text-priority-imediata",
  hoje: "bg-priority-hoje/15 text-priority-hoje",
  acompanhar: "bg-priority-acompanhar/15 text-priority-acompanhar",
  baixa: "bg-priority-baixa/15 text-priority-baixa",
};

export function PriorityBadge({ priority, className }: { priority: string; className?: string }) {
  return (
    <Badge variant="outline" className={cn("border-transparent", PRIORITY_STYLES[priority], className)}>
      {OPPORTUNITY_PRIORITY_LABELS[priority] ?? priority}
    </Badge>
  );
}
