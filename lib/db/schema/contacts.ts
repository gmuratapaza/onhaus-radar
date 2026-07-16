import { boolean, check, index, numeric, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { CONTACT_TYPE } from "./enums";
import { externalListings } from "./external-listings";

export const contacts = pgTable(
  "contacts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    externalListingId: uuid("external_listing_id")
      .notNull()
      .references(() => externalListings.id, { onDelete: "cascade" }),
    name: text("name"),
    phone: text("phone"),
    email: text("email"),
    whatsapp: text("whatsapp"),
    // Nunca nulo, default 'unconfirmed' — nunca apresentar um contato de
    // imobiliária/corretor como proprietário por omissão de dado.
    contactType: text("contact_type").notNull().default("unconfirmed"),
    source: text("source").notNull(),
    sourceUrl: text("source_url"),
    confidence: numeric("confidence", { precision: 4, scale: 3 }),
    doNotContact: boolean("do_not_contact").notNull().default(false),
    lastValidatedAt: timestamp("last_validated_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("contacts_contact_type_check", checkIn("contact_type", CONTACT_TYPE)),
    index("contacts_external_listing_idx").on(table.externalListingId),
    index("contacts_do_not_contact_idx").on(table.doNotContact),
  ],
);
