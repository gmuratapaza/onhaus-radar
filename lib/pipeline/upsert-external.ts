import "server-only";
import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { contacts, externalListings, priceHistory, propertyImages } from "@/lib/db/schema";
import type { NormalizedExternalListing } from "@/lib/connectors/types";
import type { UpsertOutcome } from "@/lib/connectors/pipeline";

function numToString(value: number | undefined): string | null {
  return value != null ? String(value) : null;
}

async function replaceImages(externalListingId: string, images: string[]) {
  await db.delete(propertyImages).where(eq(propertyImages.externalListingId, externalListingId));
  if (images.length === 0) return;
  await db.insert(propertyImages).values(images.map((imageUrl, index) => ({ externalListingId, imageUrl, sortOrder: index })));
}

async function replaceContacts(externalListingId: string, listingContacts: NormalizedExternalListing["contacts"]) {
  // Preserva do_not_contact ao reprocessar: não apagamos contatos existentes
  // marcados como "não contatar", apenas adicionamos os novos encontrados.
  const existing = await db.select().from(contacts).where(eq(contacts.externalListingId, externalListingId));
  const doNotContactValues = new Set(
    existing.filter((c) => c.doNotContact).map((c) => `${c.phone ?? ""}|${c.email ?? ""}|${c.whatsapp ?? ""}`),
  );

  await db.delete(contacts).where(and(eq(contacts.externalListingId, externalListingId), eq(contacts.doNotContact, false)));

  for (const contact of listingContacts) {
    const key = `${contact.phone ?? ""}|${contact.email ?? ""}|${contact.whatsapp ?? ""}`;
    if (doNotContactValues.has(key)) continue;
    await db.insert(contacts).values({
      externalListingId,
      name: contact.name,
      phone: contact.phone,
      email: contact.email,
      whatsapp: contact.whatsapp,
      contactType: contact.contactType || "unconfirmed",
      source: contact.source,
      sourceUrl: contact.sourceUrl,
      confidence: contact.confidence != null ? String(contact.confidence) : null,
    });
  }
}

export async function upsertExternalListing(
  listing: NormalizedExternalListing,
  hash: string,
): Promise<{ id: string; outcome: UpsertOutcome }> {
  const existingQuery = listing.externalCode
    ? and(eq(externalListings.sourceId, listing.sourceId), eq(externalListings.externalCode, listing.externalCode))
    : and(eq(externalListings.sourceId, listing.sourceId), eq(externalListings.url, listing.url));

  const [existing] = await db.select().from(externalListings).where(existingQuery);

  const baseValues = {
    title: listing.title,
    description: listing.description,
    propertyType: listing.propertyType,
    purpose: listing.purpose,
    price: numToString(listing.price),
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
    advertiserName: listing.advertiserName,
    advertiserType: listing.advertiserType,
    url: listing.url,
    mainImage: listing.mainImage,
    publicationDate: listing.publicationDate ? new Date(listing.publicationDate) : null,
    normalizedHash: hash,
  };

  if (!existing) {
    const [row] = await db
      .insert(externalListings)
      .values({ ...baseValues, sourceId: listing.sourceId, externalCode: listing.externalCode, status: "active" })
      .returning({ id: externalListings.id });
    await Promise.all([replaceImages(row.id, listing.images), replaceContacts(row.id, listing.contacts)]);
    return { id: row.id, outcome: "created" };
  }

  if (existing.normalizedHash === hash) {
    await db.update(externalListings).set({ lastSeenAt: new Date() }).where(eq(externalListings.id, existing.id));
    return { id: existing.id, outcome: "skipped" };
  }

  if (existing.price != null && listing.price != null && Number(existing.price) !== listing.price) {
    await db.insert(priceHistory).values({
      propertyOrigin: "external",
      propertyId: existing.id,
      oldPrice: existing.price,
      newPrice: numToString(listing.price),
    });
  }

  await db
    .update(externalListings)
    .set({ ...baseValues, status: "active", lastSeenAt: new Date(), updatedAt: new Date() })
    .where(eq(externalListings.id, existing.id));
  await Promise.all([replaceImages(existing.id, listing.images), replaceContacts(existing.id, listing.contacts)]);

  return { id: existing.id, outcome: "updated" };
}
