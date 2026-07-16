"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

// v1: placeholder — quando o motor de score/matching estiver ligado ao
// pipeline (task de motores), este componente passa a listar oportunidades
// imediatas recentes, fontes com falha, etc.
export function NotificationsMenu() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label="Notificações" />}>
        <Bell className="size-[18px]" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-72 p-0">
        <div className="border-b border-border px-3 py-2 text-sm font-medium">Notificações</div>
        <div className="px-3 py-6 text-center text-sm text-muted-foreground">
          Nenhuma notificação por enquanto.
        </div>
      </PopoverContent>
    </Popover>
  );
}
