import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME } from "./session";

export async function setSessionCookie(token: string, expiresAt: Date, remember: boolean) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    // Sem "manter conectado": cookie de sessão do navegador (sem `expires`),
    // some ao fechar o navegador — mas a sessão no banco já expira em 12h de qualquer forma.
    ...(remember ? { expires: expiresAt } : {}),
    path: "/",
  });
}

export async function deleteSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
}

export async function getSessionToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(SESSION_COOKIE_NAME)?.value;
}
