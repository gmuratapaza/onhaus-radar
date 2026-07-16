import "server-only";
import { and, count, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { contacts, externalListings, opportunities, sources, users } from "@/lib/db/schema";

export type OpportunityFilters = {
  status?: string;
  priority?: string;
  neighborhood?: string;
  assignedUserId?: string;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 12;

function buildWhere(filters: OpportunityFilters) {
  const conditions = [];
  if (filters.status) conditions.push(eq(opportunities.status, filters.status));
  if (filters.priority) conditions.push(eq(opportunities.priority, filters.priority));
  if (filters.neighborhood) conditions.push(eq(externalListings.neighborhood, filters.neighborhood));
  if (filters.assignedUserId) conditions.push(eq(opportunities.assignedUserId, filters.assignedUserId));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listOpportunities(filters: OpportunityFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        opportunity: opportunities,
        listing: externalListings,
        source: { id: sources.id, name: sources.name },
        assignedUser: { id: users.id, name: users.name },
      })
      .from(opportunities)
      .innerJoin(externalListings, eq(opportunities.externalListingId, externalListings.id))
      .innerJoin(sources, eq(externalListings.sourceId, sources.id))
      .leftJoin(users, eq(opportunities.assignedUserId, users.id))
      .where(where)
      .orderBy(desc(opportunities.score))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ value: count() })
      .from(opportunities)
      .innerJoin(externalListings, eq(opportunities.externalListingId, externalListings.id))
      .where(where),
  ]);

  const listingIds = rows.map((r) => r.listing.id);
  const contactCounts = listingIds.length
    ? await db
        .select({ externalListingId: contacts.externalListingId, value: count() })
        .from(contacts)
        .where(inArray(contacts.externalListingId, listingIds))
        .groupBy(contacts.externalListingId)
    : [];
  const contactCountMap = new Map(contactCounts.map((c) => [c.externalListingId, c.value]));

  const total = totalRows[0]?.value ?? 0;
  return {
    rows: rows.map((r) => ({ ...r, contactCount: contactCountMap.get(r.listing.id) ?? 0 })),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getOpportunityById(id: string) {
  const [row] = await db
    .select({
      opportunity: opportunities,
      listing: externalListings,
      source: sources,
      assignedUser: { id: users.id, name: users.name },
    })
    .from(opportunities)
    .innerJoin(externalListings, eq(opportunities.externalListingId, externalListings.id))
    .innerJoin(sources, eq(externalListings.sourceId, sources.id))
    .leftJoin(users, eq(opportunities.assignedUserId, users.id))
    .where(eq(opportunities.id, id));
  if (!row) return null;

  const listingContacts = await db.select().from(contacts).where(eq(contacts.externalListingId, row.listing.id));
  return { ...row, contacts: listingContacts };
}

export async function getAssignableUsers() {
  return db
    .select({ id: users.id, name: users.name, role: users.role })
    .from(users)
    .where(eq(users.active, true));
}
