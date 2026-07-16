import { config } from "dotenv";
import { defineConfig } from "drizzle-kit";

// tsx/drizzle-kit não carregam .env.local automaticamente (isso é um
// comportamento específico do Next.js) — carregamos explicitamente aqui.
config({ path: ".env.local" });

if (!process.env.DIRECT_URL) {
  throw new Error("DIRECT_URL não está definida — configure .env.local (veja .env.example).");
}

export default defineConfig({
  schema: "./lib/db/schema/index.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DIRECT_URL,
  },
  strict: true,
  verbose: true,
});
