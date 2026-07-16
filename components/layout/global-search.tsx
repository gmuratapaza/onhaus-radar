"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { globalSearch, type SearchResult } from "@/lib/actions/search";

const GROUP_LABELS: Record<SearchResult["group"], string> = {
  onhaus: "Imóveis On'Haus",
  external: "Imóveis externos",
};

export function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!open) return;
    startTransition(async () => {
      const data = await globalSearch(query);
      setResults(data);
    });
  }, [query, open, startTransition]);

  const grouped = results.reduce<Partial<Record<SearchResult["group"], SearchResult[]>>>((acc, r) => {
    (acc[r.group] ??= []).push(r);
    return acc;
  }, {});

  return (
    <>
      <Button
        variant="outline"
        onClick={() => setOpen(true)}
        className="h-9 w-full max-w-sm justify-start gap-2 font-normal text-muted-foreground sm:w-64"
      >
        <Search className="size-4" />
        <span className="hidden sm:inline">Buscar imóveis...</span>
        <span className="sm:hidden">Buscar</span>
        <kbd className="ml-auto hidden rounded border border-border bg-muted px-1.5 py-0.5 text-[10px] sm:inline">
          ⌘K
        </kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title="Busca global"
        description="Buscar imóveis On'Haus e externos"
      >
        <Command shouldFilter={false}>
          <CommandInput placeholder="Buscar por título, código, bairro..." value={query} onValueChange={setQuery} />
          <CommandList>
            {!isPending && results.length === 0 && (
              <CommandEmpty>
                {query.trim().length < 2 ? "Digite ao menos 2 caracteres." : "Nenhum resultado encontrado."}
              </CommandEmpty>
            )}
            {(Object.entries(grouped) as [SearchResult["group"], SearchResult[]][]).map(([group, items]) => (
              <CommandGroup key={group} heading={GROUP_LABELS[group]}>
                {items.map((item) => (
                  <CommandItem
                    key={item.id}
                    value={item.id}
                    onSelect={() => {
                      setOpen(false);
                      router.push(item.href);
                    }}
                  >
                    <div className="flex flex-col">
                      <span>{item.title}</span>
                      {item.subtitle && <span className="text-xs text-muted-foreground">{item.subtitle}</span>}
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </>
  );
}
