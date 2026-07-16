import { boolean, check, jsonb, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { SCORE_WEIGHT_DIRECTION } from "./enums";
import { users } from "./users";

// Pesos editáveis do motor de score (lib/scoring). A lógica de cada regra
// vive em código (lib/scoring/rules/*.ts); o admin ajusta apenas o peso.
export const scoreWeights = pgTable(
  "score_weights",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    key: text("key").notNull().unique(),
    label: text("label").notNull(),
    direction: text("direction").notNull(),
    weight: numeric("weight", { precision: 6, scale: 2 }).notNull(),
    active: boolean("active").notNull().default(true),
    updatedBy: uuid("updated_by").references(() => users.id),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("score_weights_direction_check", checkIn("direction", SCORE_WEIGHT_DIRECTION))],
);

// Configurações genéricas: thresholds de decisão do matching, faixas de
// prioridade do score, rate-limit dos conectores, etc. Ver lib/scoring e
// lib/matching para as chaves usadas.
export const appSettings = pgTable("app_settings", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  value: jsonb("value").notNull(),
  updatedBy: uuid("updated_by").references(() => users.id),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});
