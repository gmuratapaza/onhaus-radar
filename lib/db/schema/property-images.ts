import { check, index, pgTable, smallint, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { onhausProperties } from "./onhaus-properties";
import { externalListings } from "./external-listings";

// property_id do spec original é implicitamente polimórfico (On'Haus OU
// externo). Um único FK não expressa isso — usamos duas colunas nullable +
// CHECK garantindo que exatamente uma esteja preenchida.
export const propertyImages = pgTable(
  "property_images",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    onhausPropertyId: uuid("onhaus_property_id").references(() => onhausProperties.id, {
      onDelete: "cascade",
    }),
    externalListingId: uuid("external_listing_id").references(() => externalListings.id, {
      onDelete: "cascade",
    }),
    imageUrl: text("image_url").notNull(),
    imageHash: text("image_hash"),
    sortOrder: smallint("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "property_images_exactly_one_owner_check",
      sql`num_nonnulls(${table.onhausPropertyId}, ${table.externalListingId}) = 1`,
    ),
    index("property_images_onhaus_property_idx").on(table.onhausPropertyId),
    index("property_images_external_listing_idx").on(table.externalListingId),
  ],
);
