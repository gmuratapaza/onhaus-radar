import "server-only";
import { and, eq, gte, lte } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { onhausProperties } from "@/lib/db/schema";

// ~0.02° de latitude/longitude ≈ 2km — pré-filtro barato antes de calcular
// as 4 similaridades par a par. Sem pg_trgm/PostGIS em v1 (ver docs/architecture).
const BBOX_DEGREES = 0.02;

export async function findCandidateOnhausProperties(listing: {
  city: string;
  latitude?: number | null;
  longitude?: number | null;
}) {
  const conditions = [eq(onhausProperties.status, "active"), eq(onhausProperties.city, listing.city)];

  if (listing.latitude != null && listing.longitude != null) {
    conditions.push(
      gte(onhausProperties.latitude, String(listing.latitude - BBOX_DEGREES)),
      lte(onhausProperties.latitude, String(listing.latitude + BBOX_DEGREES)),
      gte(onhausProperties.longitude, String(listing.longitude - BBOX_DEGREES)),
      lte(onhausProperties.longitude, String(listing.longitude + BBOX_DEGREES)),
    );
  }

  return db
    .select()
    .from(onhausProperties)
    .where(and(...conditions));
}
