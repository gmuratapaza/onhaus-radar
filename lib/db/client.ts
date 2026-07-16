import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL não está definida — configure .env.local (veja .env.example).");
}

// Driver HTTP da Neon: funciona em Node e em Edge runtime (usado tanto em
// Server Components/Route Handlers quanto em middleware.ts).
const sql = neon(process.env.DATABASE_URL);

export const db = drizzle(sql, { schema });
