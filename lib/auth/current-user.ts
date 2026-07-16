import { cache } from "react";
import { getSessionToken } from "./cookies";
import { validateSessionToken } from "./session";

/** `cache()` garante uma única consulta ao banco por request, mesmo se
 * vários Server Components chamarem getCurrentUser() na mesma árvore. */
export const getCurrentUser = cache(async () => {
  const token = await getSessionToken();
  if (!token) return null;
  const { user } = await validateSessionToken(token);
  return user;
});
