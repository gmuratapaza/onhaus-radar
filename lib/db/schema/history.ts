import {
  check,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { PRICE_HISTORY_ORIGIN, RADAR_RUN_STATUS, RADAR_RUN_TYPE } from "./enums";
import { users } from "./users";
import { sources } from "./sources";

// property_id aponta para onhaus_properties OU external_listings conforme
// property_origin. Tabela append-only e de alto volume: sem FK rígida — a
// integridade é garantida na camada de aplicação (só o pipeline server-side
// grava aqui, nunca inserção direta do cliente).
export const priceHistory = pgTable(
  "price_history",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    propertyOrigin: text("property_origin").notNull(),
    propertyId: uuid("property_id").notNull(),
    oldPrice: numeric("old_price", { precision: 14, scale: 2 }),
    newPrice: numeric("new_price", { precision: 14, scale: 2 }),
    detectedAt: timestamp("detected_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("price_history_origin_check", checkIn("property_origin", PRICE_HISTORY_ORIGIN)),
    index("price_history_origin_property_idx").on(table.propertyOrigin, table.propertyId),
    index("price_history_detected_at_idx").on(table.detectedAt),
  ],
);

// action é texto livre (create/update/status_change/login/export/...), sem
// CHECK — é uma trilha de auditoria, não uma máquina de estados.
export const activityLogs = pgTable(
  "activity_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    entityType: text("entity_type").notNull(),
    entityId: uuid("entity_id").notNull(),
    action: text("action").notNull(),
    metadata: jsonb("metadata"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("activity_logs_entity_idx").on(table.entityType, table.entityId),
    index("activity_logs_user_idx").on(table.userId),
    index("activity_logs_created_at_idx").on(table.createdAt),
  ],
);

export const radarRuns = pgTable(
  "radar_runs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    sourceId: uuid("source_id").references(() => sources.id, { onDelete: "set null" }),
    runType: text("run_type").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    status: text("status").notNull().default("running"),
    listingsFound: integer("listings_found").notNull().default(0),
    listingsCreated: integer("listings_created").notNull().default(0),
    listingsUpdated: integer("listings_updated").notNull().default(0),
    errors: jsonb("errors").notNull().default([]),
    logData: jsonb("log_data"),
  },
  (table) => [
    check("radar_runs_run_type_check", checkIn("run_type", RADAR_RUN_TYPE)),
    check("radar_runs_status_check", checkIn("status", RADAR_RUN_STATUS)),
    index("radar_runs_source_idx").on(table.sourceId),
    index("radar_runs_status_idx").on(table.status),
    index("radar_runs_started_at_idx").on(table.startedAt),
    index("radar_runs_run_type_idx").on(table.runType),
  ],
);
