import "server-only";
import { and, eq, gte, isNotNull, lte } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { contacts, externalListings, onhausProperties, opportunities, propertyMatches } from "@/lib/db/schema";

export type MapPoint = {
  id: string;
  kind: "onhaus" | "opportunity" | "duplicate" | "external";
  title: string;
  neighborhood: string | null;
  price: number | null;
  latitude: number;
  longitude: number;
  status?: string;
  priority?: string;
  hasContact?: boolean;
  href: string;
};

export type MapFilters = {
  neighborhood?: string;
  priceMin?: number;
  priceMax?: number;
};

export async function getMapPoints(filters: MapFilters): Promise<MapPoint[]> {
  const onhausWhere = and(
    isNotNull(onhausProperties.latitude),
    isNotNull(onhausProperties.longitude),
    eq(onhausProperties.status, "active"),
    filters.neighborhood ? eq(onhausProperties.neighborhood, filters.neighborhood) : undefined,
    filters.priceMin !== undefined ? gte(onhausProperties.price, String(filters.priceMin)) : undefined,
    filters.priceMax !== undefined ? lte(onhausProperties.price, String(filters.priceMax)) : undefined,
  );

  const externalWhere = and(
    isNotNull(externalListings.latitude),
    isNotNull(externalListings.longitude),
    eq(externalListings.status, "active"),
    filters.neighborhood ? eq(externalListings.neighborhood, filters.neighborhood) : undefined,
    filters.priceMin !== undefined ? gte(externalListings.price, String(filters.priceMin)) : undefined,
    filters.priceMax !== undefined ? lte(externalListings.price, String(filters.priceMax)) : undefined,
  );

  const [onhausRows, externalRows, matchedListingIds, contactListingIds] = await Promise.all([
    db
      .select({
        id: onhausProperties.id,
        title: onhausProperties.title,
        neighborhood: onhausProperties.neighborhood,
        price: onhausProperties.price,
        latitude: onhausProperties.latitude,
        longitude: onhausProperties.longitude,
        status: onhausProperties.status,
      })
      .from(onhausProperties)
      .where(onhausWhere),
    db
      .select({
        id: externalListings.id,
        title: externalListings.title,
        neighborhood: externalListings.neighborhood,
        price: externalListings.price,
        latitude: externalListings.latitude,
        longitude: externalListings.longitude,
        comparisonStatus: externalListings.comparisonStatus,
        opportunityId: opportunities.id,
        opportunityPriority: opportunities.priority,
      })
      .from(externalListings)
      .leftJoin(opportunities, eq(opportunities.externalListingId, externalListings.id))
      .where(externalWhere),
    db.select({ externalListingId: propertyMatches.externalListingId }).from(propertyMatches),
    db.select({ externalListingId: contacts.externalListingId }).from(contacts),
  ]);

  const matchedSet = new Set(matchedListingIds.map((r) => r.externalListingId));
  const contactSet = new Set(contactListingIds.map((r) => r.externalListingId));

  const onhausPoints: MapPoint[] = onhausRows.map((r) => ({
    id: r.id,
    kind: "onhaus",
    title: r.title,
    neighborhood: r.neighborhood,
    price: r.price != null ? Number(r.price) : null,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    status: r.status,
    href: `/onhaus-properties/${r.id}`,
  }));

  const externalPoints: MapPoint[] = externalRows.map((r) => ({
    id: r.id,
    kind: r.opportunityId ? "opportunity" : matchedSet.has(r.id) ? "duplicate" : "external",
    title: r.title,
    neighborhood: r.neighborhood,
    price: r.price != null ? Number(r.price) : null,
    latitude: Number(r.latitude),
    longitude: Number(r.longitude),
    priority: r.opportunityPriority ?? undefined,
    hasContact: contactSet.has(r.id),
    href: `/external-listings/${r.id}`,
  }));

  return [...onhausPoints, ...externalPoints];
}

export async function getMapNeighborhoods() {
  const [a, b] = await Promise.all([
    db.selectDistinct({ value: onhausProperties.neighborhood }).from(onhausProperties),
    db.selectDistinct({ value: externalListings.neighborhood }).from(externalListings),
  ]);
  return [...new Set([...a, ...b].map((r) => r.value).filter((v): v is string => Boolean(v)))].sort();
}
