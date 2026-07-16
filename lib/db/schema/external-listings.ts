import {
  check,
  index,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { ADVERTISER_TYPE, COMPARISON_STATUS, LISTING_STATUS, PURPOSE } from "./enums";
import { sources } from "./sources";

export const externalListings = pgTable(
  "external_listings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id")
      .notNull()
      .references(() => sources.id, { onDelete: "cascade" }),
    externalCode: text("external_code"),
    title: text("title").notNull(),
    description: text("description"),
    propertyType: text("property_type").notNull(),
    purpose: text("purpose").notNull(),
    price: numeric("price", { precision: 14, scale: 2 }),
    city: text("city").notNull(),
    neighborhood: text("neighborhood"),
    addressText: text("address_text"),
    latitude: numeric("latitude", { precision: 10, scale: 7 }),
    longitude: numeric("longitude", { precision: 10, scale: 7 }),
    privateArea: numeric("private_area", { precision: 10, scale: 2 }),
    totalArea: numeric("total_area", { precision: 10, scale: 2 }),
    bedrooms: smallint("bedrooms"),
    suites: smallint("suites"),
    bathrooms: smallint("bathrooms"),
    parkingSpaces: smallint("parking_spaces"),
    advertiserName: text("advertiser_name"),
    advertiserType: text("advertiser_type").notNull().default("unknown"),
    url: text("url").notNull(),
    mainImage: text("main_image"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    publicationDate: timestamp("publication_date", { withTimezone: true }),
    status: text("status").notNull().default("active"),
    // Classificação exibida na página "Imóveis externos" (Página 4), calculada
    // pelo motor de matching/scoring a cada execução do radar.
    comparisonStatus: text("comparison_status").notNull().default("dados_insuficientes"),
    normalizedHash: text("normalized_hash").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("external_listings_status_check", checkIn("status", LISTING_STATUS)),
    check("external_listings_purpose_check", checkIn("purpose", PURPOSE)),
    check("external_listings_advertiser_type_check", checkIn("advertiser_type", ADVERTISER_TYPE)),
    check(
      "external_listings_comparison_status_check",
      checkIn("comparison_status", COMPARISON_STATUS),
    ),
    unique("external_listings_source_code_unique").on(table.sourceId, table.externalCode),
    index("external_listings_source_idx").on(table.sourceId),
    index("external_listings_status_idx").on(table.status),
    index("external_listings_comparison_status_idx").on(table.comparisonStatus),
    index("external_listings_neighborhood_idx").on(table.neighborhood),
    index("external_listings_city_idx").on(table.city),
    index("external_listings_geo_idx").on(table.latitude, table.longitude),
  ],
);
