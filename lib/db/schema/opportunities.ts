import {
  check,
  index,
  jsonb,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { OPPORTUNITY_PRIORITY, OPPORTUNITY_STATUS } from "./enums";
import { externalListings } from "./external-listings";
import { users } from "./users";
import type { ScoreDetailItem } from "@/lib/scoring/types";

// Uma oportunidade por external_listing (1:1) — a ausência de qualquer
// property_matches acima do threshold de correspondência é o próprio sinal
// que dispara a criação da oportunidade (ver lib/scoring/engine.ts).
export const opportunities = pgTable(
  "opportunities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    externalListingId: uuid("external_listing_id")
      .notNull()
      .unique()
      .references(() => externalListings.id, { onDelete: "cascade" }),
    score: smallint("score").notNull(),
    // Array de { key, label, direction, points, triggered, explanation } —
    // é o "Score: 82 / +25 ..." mostrado na UI (docs/scoring-model.md).
    scoreDetails: jsonb("score_details").$type<ScoreDetailItem[]>().notNull().default([]),
    priority: text("priority").notNull(),
    status: text("status").notNull().default("nova"),
    assignedUserId: uuid("assigned_user_id").references(() => users.id),
    nextActionAt: timestamp("next_action_at", { withTimezone: true }),
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("opportunities_priority_check", checkIn("priority", OPPORTUNITY_PRIORITY)),
    check("opportunities_status_check", checkIn("status", OPPORTUNITY_STATUS)),
    index("opportunities_priority_idx").on(table.priority),
    index("opportunities_status_idx").on(table.status),
    index("opportunities_score_idx").on(table.score),
    index("opportunities_assigned_user_idx").on(table.assignedUserId),
  ],
);
