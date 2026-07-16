import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { contacts, externalListings } from "@/lib/db/schema";

export type ContactFilters = {
  contactType?: string;
  doNotContact?: boolean;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 20;

function buildWhere(filters: ContactFilters) {
  const conditions = [];
  if (filters.contactType) conditions.push(eq(contacts.contactType, filters.contactType));
  if (filters.doNotContact !== undefined) conditions.push(eq(contacts.doNotContact, filters.doNotContact));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listContacts(filters: ContactFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        contact: contacts,
        listing: { id: externalListings.id, title: externalListings.title },
      })
      .from(contacts)
      .innerJoin(externalListings, eq(contacts.externalListingId, externalListings.id))
      .where(where)
      .orderBy(desc(contacts.createdAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(contacts).where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}
