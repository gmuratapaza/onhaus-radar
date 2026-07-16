import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, users } from "@/lib/db/schema";

export type ActivityLogFilters = {
  entityType?: string;
  entityId?: string;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 30;

function buildWhere(filters: ActivityLogFilters) {
  const conditions = [];
  if (filters.entityType) conditions.push(eq(activityLogs.entityType, filters.entityType));
  if (filters.entityId) conditions.push(eq(activityLogs.entityId, filters.entityId));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listActivityLogs(filters: ActivityLogFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select({ log: activityLogs, user: { id: users.id, name: users.name } })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .where(where)
      .orderBy(desc(activityLogs.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(activityLogs).where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getActivityEntityTypes() {
  const rows = await db.selectDistinct({ value: activityLogs.entityType }).from(activityLogs);
  return rows.map((r) => r.value).sort();
}
