import "server-only";
import { asc } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { users } from "@/lib/db/schema";

export async function listUsers() {
  return db.select().from(users).orderBy(asc(users.name));
}
