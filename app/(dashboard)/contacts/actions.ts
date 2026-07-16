"use server";

import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import { activityLogs, contacts } from "@/lib/db/schema";
import { getCurrentUser } from "@/lib/auth/current-user";
import { requireRole } from "@/lib/auth/guards";

export async function toggleDoNotContact(contactId: string, doNotContact: boolean) {
  const user = requireRole(await getCurrentUser(), "analista");

  await db.update(contacts).set({ doNotContact }).where(eq(contacts.id, contactId));
  await db.insert(activityLogs).values({
    userId: user.id,
    entityType: "contact",
    entityId: contactId,
    action: doNotContact ? "marked_do_not_contact" : "unmarked_do_not_contact",
  });

  revalidatePath("/contacts");
}
