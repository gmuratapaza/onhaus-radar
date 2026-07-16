import { redirect } from "next/navigation";
import { desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { radarRuns } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { SidebarProvider } from "@/components/layout/sidebar-context";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [lastRun] = await db
    .select({ finishedAt: radarRuns.finishedAt })
    .from(radarRuns)
    .where(eq(radarRuns.status, "success"))
    .orderBy(desc(radarRuns.finishedAt))
    .limit(1);

  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar user={user} />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar user={user} lastUpdatedAt={lastRun?.finishedAt ?? null} />
          <main className="flex-1 bg-muted/30 p-4 lg:p-6">{children}</main>
        </div>
      </div>
    </SidebarProvider>
  );
}
