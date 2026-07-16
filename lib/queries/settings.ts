import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { appSettings, scoreWeights } from "@/lib/db/schema";

export async function listScoreWeights() {
  return db.select().from(scoreWeights).orderBy(asc(scoreWeights.direction), asc(scoreWeights.label));
}

export async function listAppSettings() {
  return db.select().from(appSettings).orderBy(asc(appSettings.key));
}
