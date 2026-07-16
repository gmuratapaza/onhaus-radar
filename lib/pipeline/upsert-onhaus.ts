import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { onhausProperties, priceHistory, propertyImages } from "@/lib/db/schema";
import type { NormalizedOnhausProperty } from "@/lib/connectors/types";
import type { UpsertOutcome } from "@/lib/connectors/pipeline";

function numToString(value: number | undefined): string | null {
  return value != null ? String(value) : null;
}

async function replaceImages(onhausPropertyId: string, images: string[]) {
  await db.delete(propertyImages).where(eq(propertyImages.onhausPropertyId, onhausPropertyId));
  if (images.length === 0) return;
  await db.insert(propertyImages).values(
    images.map((imageUrl, index) => ({ onhausPropertyId, imageUrl, sortOrder: index })),
  );
}

/** Upsert de um imóvel On'Haus normalizado. Retorna o outcome (para
 * lib/connectors/pipeline.ts) e o id da linha, usado pelo orquestrador para
 * decidir o que marcar como removido ao final da varredura. */
export async function upsertOnhausProperty(
  listing: NormalizedOnhausProperty,
  hash: string,
): Promise<{ id: string; outcome: UpsertOutcome }> {
  const [existing] = await db.select().from(onhausProperties).where(eq(onhausProperties.onhausCode, listing.onhausCode));

  const baseValues = {
    title: listing.title,
    description: listing.description,
    purpose: listing.purpose,
    propertyType: listing.propertyType,
    price: numToString(listing.price),
    condominiumFee: numToString(listing.condominiumFee),
    iptu: numToString(listing.iptu),
    city: listing.city,
    neighborhood: listing.neighborhood,
    addressText: listing.addressText,
    latitude: numToString(listing.latitude),
    longitude: numToString(listing.longitude),
    privateArea: numToString(listing.privateArea),
    totalArea: numToString(listing.totalArea),
    bedrooms: listing.bedrooms,
    suites: listing.suites,
    bathrooms: listing.bathrooms,
    parkingSpaces: listing.parkingSpaces,
    url: listing.url,
    mainImage: listing.mainImage,
    photoCount: listing.images.length,
    propertyHash: hash,
  };

  if (!existing) {
    const [row] = await db
      .insert(onhausProperties)
      .values({ ...baseValues, onhausCode: listing.onhausCode, status: "active" })
      .returning({ id: onhausProperties.id });
    await replaceImages(row.id, listing.images);
    return { id: row.id, outcome: "created" };
  }

  if (existing.propertyHash === hash) {
    await db
      .update(onhausProperties)
      .set({ lastSeenAt: new Date(), lastCheckedAt: new Date() })
      .where(eq(onhausProperties.id, existing.id));
    return { id: existing.id, outcome: "skipped" };
  }

  if (existing.price != null && listing.price != null && Number(existing.price) !== listing.price) {
    await db.insert(priceHistory).values({
      propertyOrigin: "onhaus",
      propertyId: existing.id,
      oldPrice: existing.price,
      newPrice: numToString(listing.price),
    });
  }

  await db
    .update(onhausProperties)
    .set({ ...baseValues, status: "active", lastSeenAt: new Date(), lastCheckedAt: new Date(), updatedAt: new Date() })
    .where(eq(onhausProperties.id, existing.id));
  await replaceImages(existing.id, listing.images);

  return { id: existing.id, outcome: "updated" };
}
