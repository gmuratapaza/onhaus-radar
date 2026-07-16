import "server-only";
import { and, count, desc, eq, gte, inArray, lte } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { contacts, externalListings, opportunities, propertyImages, sources } from "@/lib/db/schema";

export type ExternalListingFilters = {
  neighborhood?: string;
  sourceId?: string;
  comparisonStatus?: string;
  status?: string;
  priceMin?: number;
  priceMax?: number;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 20;

function buildWhere(filters: ExternalListingFilters) {
  const conditions = [];
  if (filters.neighborhood) conditions.push(eq(externalListings.neighborhood, filters.neighborhood));
  if (filters.sourceId) conditions.push(eq(externalListings.sourceId, filters.sourceId));
  if (filters.comparisonStatus) conditions.push(eq(externalListings.comparisonStatus, filters.comparisonStatus));
  if (filters.status) conditions.push(eq(externalListings.status, filters.status));
  if (filters.priceMin !== undefined) conditions.push(gte(externalListings.price, String(filters.priceMin)));
  if (filters.priceMax !== undefined) conditions.push(lte(externalListings.price, String(filters.priceMax)));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listExternalListings(filters: ExternalListingFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        listing: externalListings,
        source: { id: sources.id, name: sources.name },
        opportunityScore: opportunities.score,
      })
      .from(externalListings)
      .innerJoin(sources, eq(externalListings.sourceId, sources.id))
      .leftJoin(opportunities, eq(opportunities.externalListingId, externalListings.id))
      .where(where)
      .orderBy(desc(externalListings.firstSeenAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(externalListings).where(where),
  ]);

  const listingIds = rows.map((r) => r.listing.id);
  const primaryContacts = listingIds.length
    ? await db
        .select({
          externalListingId: contacts.externalListingId,
          name: contacts.name,
          contactType: contacts.contactType,
          confidence: contacts.confidence,
        })
        .from(contacts)
        .where(inArray(contacts.externalListingId, listingIds))
    : [];
  const contactByListing = new Map<string, (typeof primaryContacts)[number]>();
  for (const c of primaryContacts) {
    if (!contactByListing.has(c.externalListingId)) contactByListing.set(c.externalListingId, c);
  }

  const hashes = [...new Set(rows.map((r) => r.listing.normalizedHash))];
  const hashCounts = hashes.length
    ? await db
        .select({ hash: externalListings.normalizedHash, value: count() })
        .from(externalListings)
        .where(inArray(externalListings.normalizedHash, hashes))
        .groupBy(externalListings.normalizedHash)
    : [];
  const countByHash = new Map(hashCounts.map((h) => [h.hash, h.value]));

  const total = totalRows[0]?.value ?? 0;
  return {
    rows: rows.map((r) => ({
      ...r,
      contact: contactByListing.get(r.listing.id) ?? null,
      sourceCount: countByHash.get(r.listing.normalizedHash) ?? 1,
    })),
    total,
    page,
    pageSize,
    pageCount: Math.max(1, Math.ceil(total / pageSize)),
  };
}

export async function getExternalListingFilterOptions() {
  const [neighborhoods, sourceRows] = await Promise.all([
    db.selectDistinct({ value: externalListings.neighborhood }).from(externalListings),
    db.select({ id: sources.id, name: sources.name }).from(sources),
  ]);
  return {
    neighborhoods: neighborhoods.map((r) => r.value).filter((v): v is string => Boolean(v)).sort(),
    sources: sourceRows,
  };
}

export async function getExternalListingById(id: string) {
  const [row] = await db
    .select({ listing: externalListings, source: sources })
    .from(externalListings)
    .innerJoin(sources, eq(externalListings.sourceId, sources.id))
    .where(eq(externalListings.id, id));
  if (!row) return null;

  const [images, listingContacts, opportunity] = await Promise.all([
    db.select().from(propertyImages).where(eq(propertyImages.externalListingId, id)),
    db.select().from(contacts).where(eq(contacts.externalListingId, id)),
    db.select().from(opportunities).where(eq(opportunities.externalListingId, id)).then((r) => r[0] ?? null),
  ]);

  return { ...row, images, contacts: listingContacts, opportunity };
}
