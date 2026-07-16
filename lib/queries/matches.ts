import "server-only";
import { and, count, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { externalListings, onhausProperties, propertyImages, propertyMatches, sources, users } from "@/lib/db/schema";

export type MatchFilters = {
  decision?: string;
  onhausPropertyId?: string;
  externalListingId?: string;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 20;

function buildWhere(filters: MatchFilters) {
  const conditions = [];
  if (filters.decision) conditions.push(eq(propertyMatches.decision, filters.decision));
  if (filters.onhausPropertyId) conditions.push(eq(propertyMatches.onhausPropertyId, filters.onhausPropertyId));
  if (filters.externalListingId) conditions.push(eq(propertyMatches.externalListingId, filters.externalListingId));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listMatches(filters: MatchFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select({
        match: propertyMatches,
        externalListing: { id: externalListings.id, title: externalListings.title, mainImage: externalListings.mainImage },
        onhausProperty: { id: onhausProperties.id, title: onhausProperties.title, mainImage: onhausProperties.mainImage },
      })
      .from(propertyMatches)
      .innerJoin(externalListings, eq(propertyMatches.externalListingId, externalListings.id))
      .innerJoin(onhausProperties, eq(propertyMatches.onhausPropertyId, onhausProperties.id))
      .where(where)
      .orderBy(desc(propertyMatches.overallSimilarity))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(propertyMatches).where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getMatchById(id: string) {
  const [row] = await db
    .select({
      match: propertyMatches,
      externalListing: externalListings,
      onhausProperty: onhausProperties,
      externalSource: { id: sources.id, name: sources.name },
      reviewer: { id: users.id, name: users.name },
    })
    .from(propertyMatches)
    .innerJoin(externalListings, eq(propertyMatches.externalListingId, externalListings.id))
    .innerJoin(onhausProperties, eq(propertyMatches.onhausPropertyId, onhausProperties.id))
    .innerJoin(sources, eq(externalListings.sourceId, sources.id))
    .leftJoin(users, eq(propertyMatches.reviewedBy, users.id))
    .where(eq(propertyMatches.id, id));

  if (!row) return null;

  const [externalImages, onhausImages] = await Promise.all([
    db.select().from(propertyImages).where(eq(propertyImages.externalListingId, row.externalListing.id)),
    db.select().from(propertyImages).where(eq(propertyImages.onhausPropertyId, row.onhausProperty.id)),
  ]);

  return { ...row, externalImages, onhausImages };
}
