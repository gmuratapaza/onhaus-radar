import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE_NAME, validateSessionToken } from "@/lib/auth/session";

const PUBLIC_PATHS = ["/login"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicPath = PUBLIC_PATHS.some((path) => pathname.startsWith(path));

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const { user } = token ? await validateSessionToken(token) : { user: null };

  if (!user && !isPublicPath) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (user && isPublicPath) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  // Deixa de fora assets estáticos e a rota de cron (autenticada por segredo
  // de cabeçalho, não por sessão de usuário).
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|brand|api/cron).*)"],
};
