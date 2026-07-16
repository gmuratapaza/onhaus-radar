"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/brand/logo";
import { SidebarNav } from "./sidebar-nav";
import type { SessionUser } from "@/lib/auth/session";

export function MobileSidebar({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon" className="lg:hidden">
            <Menu className="size-5" />
          </Button>
        }
      />
      <SheetContent side="left" className="w-72 gap-0 p-0">
        <SheetHeader className="h-16 flex-row items-center gap-2.5 border-b border-sidebar-border bg-sidebar px-4">
          <Logo variant="mark" className="w-8 shrink-0" />
          <SheetTitle className="text-sm text-sidebar-foreground">On&apos;Haus Radar</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto bg-sidebar py-3">
          <SidebarNav user={user} onNavigate={() => setOpen(false)} />
        </div>
      </SheetContent>
    </Sheet>
  );
}
