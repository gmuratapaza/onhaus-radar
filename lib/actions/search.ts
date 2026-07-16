"use server";

import { ilike } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { externalListings, onhausProperties } from "@/lib/db/schema";

export type SearchResult = {
  id: string;
  title: string;
  subtitle: string;
  href: string;
  group: "onhaus" | "external";
};

export async function globalSearch(query: string): Promise<SearchResult[]> {
  const q = query.trim();
  if (q.length < 2) return [];
  const pattern = `%${q}%`;

  const [onhaus, external] = await Promise.all([
    db
      .select({
        id: onhausProperties.id,
        title: onhausProperties.title,
        onhausCode: onhausProperties.onhausCode,
        neighborhood: onhausProperties.neighborhood,
      })
      .from(onhausProperties)
      .where(ilike(onhausProperties.title, pattern))
      .limit(5),
    db
      .select({
        id: externalListings.id,
        title: externalListings.title,
        neighborhood: externalListings.neighborhood,
      })
      .from(externalListings)
      .where(ilike(externalListings.title, pattern))
      .limit(5),
  ]);

  return [
    ...onhaus.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: [p.onhausCode, p.neighborhood].filter(Boolean).join(" · "),
      href: `/onhaus-properties/${p.id}`,
      group: "onhaus" as const,
    })),
    ...external.map((p) => ({
      id: p.id,
      title: p.title,
      subtitle: p.neighborhood ?? "",
      href: `/external-listings/${p.id}`,
      group: "external" as const,
    })),
  ];
}
