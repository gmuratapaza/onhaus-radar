import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";
import { MobileSidebar } from "./mobile-sidebar";
import { GlobalSearch } from "./global-search";
import { NotificationsMenu } from "./notifications-menu";
import { UserMenu } from "./user-menu";
import { RadarTriggerButton } from "./radar-trigger-button";
import type { SessionUser } from "@/lib/auth/session";

export function Topbar({ user, lastUpdatedAt }: { user: SessionUser; lastUpdatedAt: Date | null }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80 lg:px-6">
      <MobileSidebar user={user} />
      <GlobalSearch />
      <div className="ml-auto flex items-center gap-1.5">
        <span className="hidden text-xs text-muted-foreground md:inline">
          {lastUpdatedAt
            ? `Última atualização ${formatDistanceToNow(lastUpdatedAt, { addSuffix: true, locale: ptBR })}`
            : "Radar ainda não executado"}
        </span>
        <RadarTriggerButton />
        <NotificationsMenu />
        <UserMenu user={user} />
      </div>
    </header>
  );
}
