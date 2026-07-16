"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { SidebarNav } from "./sidebar-nav";
import { useSidebar } from "./sidebar-context";
import type { SessionUser } from "@/lib/auth/session";
import { cn } from "@/lib/utils";

export function Sidebar({ user }: { user: SessionUser }) {
  const { collapsed, toggle } = useSidebar();

  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 lg:flex",
        collapsed ? "w-[68px]" : "w-64",
      )}
    >
      <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-sidebar-border px-4">
        <Logo variant="mark" className="w-8 shrink-0" />
        {!collapsed && (
          <span className="truncate font-heading text-sm text-sidebar-foreground">On&apos;Haus Radar</span>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-3">
        <SidebarNav user={user} collapsed={collapsed} />
      </div>

      <button
        onClick={toggle}
        className="flex h-12 shrink-0 items-center justify-center gap-2 border-t border-sidebar-border text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        aria-label={collapsed ? "Expandir menu" : "Recolher menu"}
      >
        {collapsed ? <PanelLeftOpen className="size-4" /> : <PanelLeftClose className="size-4" />}
      </button>
    </aside>
  );
}
