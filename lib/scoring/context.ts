import "server-only";
import { count, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings, contacts, externalListings, propertyMatches } from "@/lib/db/schema";

const DEFAULT_PRIORITY_NEIGHBORHOODS = ["Itaim Bibi", "Jardins", "Vila Nova Conceição", "Alto de Pinheiros", "Jardim Europa"];
const DEFAULT_STRATEGIC_TICKET_MIN = 3_000_000;

export async function buildScoringContext(listingId: string) {
  const [listing] = await db.select().from(externalListings).where(eq(externalListings.id, listingId));
  if (!listing) throw new Error(`External listing ${listingId} não encontrado.`);

  const [matches, listingContacts, prioritySetting, ticketSetting, sameHashCount] = await Promise.all([
    db.select().from(propertyMatches).where(eq(propertyMatches.externalListingId, listingId)),
    db.select().from(contacts).where(eq(contacts.externalListingId, listingId)),
    db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "priority_neighborhoods"))
      .then((r) => r[0]),
    db
      .select()
      .from(appSettings)
      .where(eq(appSettings.key, "strategic_ticket_min"))
      .then((r) => r[0]),
    db.select({ value: count() }).from(externalListings).where(eq(externalListings.normalizedHash, listing.normalizedHash)),
  ]);

  const priorityNeighborhoods = (prioritySetting?.value as string[] | undefined) ?? DEFAULT_PRIORITY_NEIGHBORHOODS;
  const strategicTicketMin = (ticketSetting?.value as number | undefined) ?? DEFAULT_STRATEGIC_TICKET_MIN;

  const bestMatch = matches.reduce<(typeof matches)[number] | null>((best, m) => {
    if (!best || Number(m.overallSimilarity) > Number(best.overallSimilarity)) return m;
    return best;
  }, null);

  const hasOnhausMatch = bestMatch != null && ["mesmo_imovel", "provavelmente_mesmo"].includes(bestMatch.decision);
  const directContact = listingContacts.find(
    (c) => c.contactType === "owner_declared" || c.contactType === "possible_owner",
  );
  const brokerOnlyContact =
    listingContacts.length > 0 && listingContacts.every((c) => c.contactType === "broker" || c.contactType === "agency");

  return {
    listing,
    hasOnhausMatch,
    sourceCount: sameHashCount[0]?.value ?? 1,
    hasDirectContact: Boolean(directContact),
    contactIsBrokerOnly: brokerOnlyContact,
    isPriorityNeighborhood: listing.neighborhood ? priorityNeighborhoods.includes(listing.neighborhood) : false,
    isStrategicTicket: listing.price != null && Number(listing.price) >= strategicTicketMin,
    bestMatchConfidence: bestMatch ? Number(bestMatch.overallSimilarity) : null,
  };
}

export type ScoringContext = Awaited<ReturnType<typeof buildScoringContext>>;
