import {
  check,
  index,
  integer,
  numeric,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { PROPERTY_STATUS, PURPOSE } from "./enums";

export const onhausProperties = pgTable(
  "onhaus_properties",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    onhausCode: text("onhaus_code").notNull().unique(),
    title: text("title").notNull(),
    description: text("description"),
    purpose: text("purpose").notNull(),
    // Tipo do imóvel (apartamento, casa, cobertura, terreno, sala comercial...)
    // é texto livre: o catálogo de tipos varia demais para valer um CHECK.
    propertyType: text("property_type").notNull(),
    price: numeric("price", { precision: 14, scale: 2 }),
    condominiumFee: numeric("condominium_fee", { precision: 12, scale: 2 }),
    iptu: numeric("iptu", { precision: 12, scale: 2 }),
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
    url: text("url").notNull(),
    mainImage: text("main_image"),
    status: text("status").notNull().default("active"),
    firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastSeenAt: timestamp("last_seen_at", { withTimezone: true }).notNull().defaultNow(),
    lastCheckedAt: timestamp("last_checked_at", { withTimezone: true }).notNull().defaultNow(),
    // Hash do conteúdo normalizado — usado pelo pipeline de coleta para
    // pular updates sem alteração real (ver lib/connectors/pipeline.ts).
    propertyHash: text("property_hash").notNull(),
    photoCount: integer("photo_count").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("onhaus_properties_status_check", checkIn("status", PROPERTY_STATUS)),
    check("onhaus_properties_purpose_check", checkIn("purpose", PURPOSE)),
    index("onhaus_properties_status_idx").on(table.status),
    index("onhaus_properties_neighborhood_idx").on(table.neighborhood),
    index("onhaus_properties_city_idx").on(table.city),
    index("onhaus_properties_last_seen_idx").on(table.lastSeenAt),
    index("onhaus_properties_geo_idx").on(table.latitude, table.longitude),
  ],
);
