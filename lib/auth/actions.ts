"use server";

import { redirect } from "next/navigation";
import { deleteSessionCookie, getSessionToken } from "./cookies";
import { invalidateSession, validateSessionToken } from "./session";

export async function logoutAction() {
  const token = await getSessionToken();
  if (token) {
    const { session } = await validateSessionToken(token);
    if (session) await invalidateSession(session.id);
  }
  await deleteSessionCookie();
  redirect("/login");
}
