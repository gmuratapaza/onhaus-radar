import { boolean, check, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";
import { checkIn } from "./helpers";
import { USER_ROLES } from "./enums";

export const users = pgTable(
  "users",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    email: text("email").notNull().unique(),
    passwordHash: text("password_hash").notNull(),
    role: text("role").notNull().default("visualizador"),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check("users_role_check", checkIn("role", USER_ROLES))],
);

// Sessões de login próprias (sem provedor externo). `id` é o hash SHA-256 do
// token opaco enviado ao navegador via cookie httpOnly — o token bruto nunca
// é persistido, só o hash, seguindo o padrão usado pela biblioteca Lucia.
export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});
