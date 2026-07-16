import { check, index, numeric, pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { MATCH_DECISION } from "./enums";
import { externalListings } from "./external-listings";
import { onhausProperties } from "./onhaus-properties";
import { users } from "./users";

export const propertyMatches = pgTable(
  "property_matches",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    externalListingId: uuid("external_listing_id")
      .notNull()
      .references(() => externalListings.id, { onDelete: "cascade" }),
    onhausPropertyId: uuid("onhaus_property_id")
      .notNull()
      .references(() => onhausProperties.id, { onDelete: "cascade" }),
    imageSimilarity: numeric("image_similarity", { precision: 5, scale: 4 }),
    textSimilarity: numeric("text_similarity", { precision: 5, scale: 4 }),
    attributeSimilarity: numeric("attribute_similarity", { precision: 5, scale: 4 }),
    geographicSimilarity: numeric("geographic_similarity", { precision: 5, scale: 4 }),
    overallSimilarity: numeric("overall_similarity", { precision: 5, scale: 4 }).notNull(),
    decision: text("decision").notNull().default("revisao_humana"),
    reviewedBy: uuid("reviewed_by").references(() => users.id),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("property_matches_decision_check", checkIn("decision", MATCH_DECISION)),
    unique("property_matches_pair_unique").on(table.externalListingId, table.onhausPropertyId),
    index("property_matches_external_listing_idx").on(table.externalListingId),
    index("property_matches_onhaus_property_idx").on(table.onhausPropertyId),
    index("property_matches_decision_idx").on(table.decision),
    index("property_matches_overall_similarity_idx").on(table.overallSimilarity),
  ],
);
