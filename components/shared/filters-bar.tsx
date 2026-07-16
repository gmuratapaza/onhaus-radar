"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";

export type FilterField =
  | { type: "select"; key: string; label: string; options: { label: string; value: string }[] }
  | { type: "number-range"; key: string; label: string; minKey: string; maxKey: string };

export function FiltersBar({ fields }: { fields: FilterField[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function updateParam(key: string, value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    params.delete("page");
    router.push(`${pathname}?${params.toString()}`);
  }

  const hasActiveFilters = fields.some((field) =>
    field.type === "select"
      ? Boolean(searchParams.get(field.key))
      : Boolean(searchParams.get(field.minKey) || searchParams.get(field.maxKey)),
  );

  return (
    <div className="flex flex-wrap items-end gap-3">
      {fields.map((field) => {
        if (field.type === "select") {
          return (
            <div key={field.key} className="flex flex-col gap-1">
              <label className="text-xs text-muted-foreground">{field.label}</label>
              <Select
                value={searchParams.get(field.key) ?? "all"}
                onValueChange={(value) => updateParam(field.key, value === "all" ? "" : String(value))}
              >
                <SelectTrigger size="sm" className="w-[150px] text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos</SelectItem>
                  {field.options.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          );
        }

        return (
          <div key={field.key} className="flex flex-col gap-1">
            <label className="text-xs text-muted-foreground">{field.label}</label>
            <div className="flex items-center gap-1">
              <Input
                type="number"
                placeholder="Mín."
                className="h-7 w-20 text-xs"
                defaultValue={searchParams.get(field.minKey) ?? ""}
                onBlur={(event) => updateParam(field.minKey, event.target.value)}
              />
              <span className="text-muted-foreground">–</span>
              <Input
                type="number"
                placeholder="Máx."
                className="h-7 w-20 text-xs"
                defaultValue={searchParams.get(field.maxKey) ?? ""}
                onBlur={(event) => updateParam(field.maxKey, event.target.value)}
              />
            </div>
          </div>
        );
      })}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" className="gap-1 text-xs" onClick={() => router.push(pathname)}>
          <X className="size-3" />
          Limpar filtros
        </Button>
      )}
    </div>
  );
}
