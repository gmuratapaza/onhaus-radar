import { withRetry } from "../rate-limit";

const USER_AGENT =
  process.env.SCRAPER_USER_AGENT ??
  "OnHausRadarBot/1.0 (+contato@onhaus.com.br; coleta de páginas públicas para uso interno)";

/** Busca uma página pública com retry/backoff e um User-Agent identificável.
 * Nunca autentica nem tenta contornar bloqueios — apenas GET em HTML público. */
export async function fetchHtml(url: string): Promise<string> {
  return withRetry(
    async () => {
      const res = await fetch(url, {
        headers: { "User-Agent": USER_AGENT, Accept: "text/html" },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ao buscar ${url}`);
      return res.text();
    },
    { retries: Number(process.env.SCRAPER_MAX_RETRIES ?? 3) },
  );
}
