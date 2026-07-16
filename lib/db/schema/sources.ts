import { boolean, check, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { INTEGRATION_TYPE, SOURCE_FREQUENCY, SOURCE_TYPE } from "./enums";

export const sources = pgTable(
  "sources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    domain: text("domain").notNull(),
    sourceType: text("source_type").notNull(),
    integrationType: text("integration_type").notNull(),
    active: boolean("active").notNull().default(true),
    frequency: text("frequency").notNull().default("daily"),
    lastRunAt: timestamp("last_run_at", { withTimezone: true }),
    lastSuccessAt: timestamp("last_success_at", { withTimezone: true }),
    lastError: text("last_error"),
    // Não fazia parte da lista original de colunas do usuário, mas cobre o
    // campo "observações" pedido na página Fontes — demais métricas da
    // página (qtd. de anúncios, erros, tempo médio) são agregadas a partir
    // de radar_runs, não precisam de coluna própria aqui.
    notes: text("notes"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("sources_source_type_check", checkIn("source_type", SOURCE_TYPE)),
    check("sources_integration_type_check", checkIn("integration_type", INTEGRATION_TYPE)),
    check("sources_frequency_check", checkIn("frequency", SOURCE_FREQUENCY)),
  ],
);
