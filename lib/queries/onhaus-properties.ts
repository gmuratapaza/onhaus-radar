import "server-only";
import { and, asc, count, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { onhausProperties, propertyImages } from "@/lib/db/schema";

export type OnhausPropertyFilters = {
  neighborhood?: string;
  propertyType?: string;
  purpose?: string;
  status?: string;
  priceMin?: number;
  priceMax?: number;
  bedrooms?: number;
  areaMin?: number;
  areaMax?: number;
  page?: number;
  pageSize?: number;
};

const DEFAULT_PAGE_SIZE = 20;

function buildWhere(filters: OnhausPropertyFilters) {
  const conditions = [];
  if (filters.neighborhood) conditions.push(eq(onhausProperties.neighborhood, filters.neighborhood));
  if (filters.propertyType) conditions.push(eq(onhausProperties.propertyType, filters.propertyType));
  if (filters.purpose) conditions.push(eq(onhausProperties.purpose, filters.purpose));
  if (filters.status) conditions.push(eq(onhausProperties.status, filters.status));
  if (filters.priceMin !== undefined) conditions.push(gte(onhausProperties.price, String(filters.priceMin)));
  if (filters.priceMax !== undefined) conditions.push(lte(onhausProperties.price, String(filters.priceMax)));
  if (filters.bedrooms !== undefined) conditions.push(gte(onhausProperties.bedrooms, filters.bedrooms));
  if (filters.areaMin !== undefined) conditions.push(gte(onhausProperties.totalArea, String(filters.areaMin)));
  if (filters.areaMax !== undefined) conditions.push(lte(onhausProperties.totalArea, String(filters.areaMax)));
  return conditions.length ? and(...conditions) : undefined;
}

export async function listOnhausProperties(filters: OnhausPropertyFilters) {
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? DEFAULT_PAGE_SIZE;
  const where = buildWhere(filters);

  const [rows, totalRows] = await Promise.all([
    db
      .select()
      .from(onhausProperties)
      .where(where)
      .orderBy(desc(onhausProperties.lastSeenAt))
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db.select({ value: count() }).from(onhausProperties).where(where),
  ]);

  const total = totalRows[0]?.value ?? 0;
  return { rows, total, page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)) };
}

export async function getOnhausPropertyFilterOptions() {
  const [neighborhoods, types] = await Promise.all([
    db.selectDistinct({ value: onhausProperties.neighborhood }).from(onhausProperties),
    db.selectDistinct({ value: onhausProperties.propertyType }).from(onhausProperties),
  ]);
  return {
    neighborhoods: neighborhoods.map((r) => r.value).filter((v): v is string => Boolean(v)).sort(),
    types: types.map((r) => r.value).filter((v): v is string => Boolean(v)).sort(),
  };
}

export async function getOnhausPropertyById(id: string) {
  const [property] = await db.select().from(onhausProperties).where(eq(onhausProperties.id, id));
  if (!property) return null;

  const images = await db
    .select()
    .from(propertyImages)
    .where(eq(propertyImages.onhausPropertyId, id))
    .orderBy(asc(propertyImages.sortOrder));

  return { property, images };
}
