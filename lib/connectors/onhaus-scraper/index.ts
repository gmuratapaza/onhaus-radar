import { fetchHtml } from "./fetch-html";
import { parseOnhausListingHtml } from "./parser";
import { normalizeOnhausListing } from "./normalize";
import { ONHAUS_SCRAPER_CONFIG } from "./selectors";
import { sleep } from "../rate-limit";
import type { NormalizedOnhausProperty, OnhausSourceConnector, ValidationResult } from "../types";

const BASE_URL = process.env.ONHAUS_BASE_URL ?? "https://onhausimob.com.br";
const MIN_DELAY_MS = Number(process.env.SCRAPER_MIN_DELAY_MS ?? 800);
const MAX_PAGES = 60; // trava de segurança contra paginação infinita/quebrada

/** Percorre a busca pública paginada e coleta as URLs de todos os anúncios.
 * Para quando uma página não traz nenhum link novo (fim da paginação). */
async function discoverListingUrls(limit?: number): Promise<string[]> {
  const urls = new Set<string>();

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const pageUrl = `${BASE_URL}${ONHAUS_SCRAPER_CONFIG.searchPath}&${ONHAUS_SCRAPER_CONFIG.pageParam}=${page}`;
    const html = await fetchHtml(pageUrl);

    const before = urls.size;
    for (const match of html.matchAll(ONHAUS_SCRAPER_CONFIG.listingLinkPattern)) {
      urls.add(new URL(match[1], BASE_URL).toString());
    }

    if (urls.size === before) break; // página sem links novos = acabou
    if (limit && urls.size >= limit) break;

    await sleep(MIN_DELAY_MS);
  }

  return [...urls].slice(0, limit);
}

export const onhausScraperConnector: OnhausSourceConnector = {
  key: "onhaus-scraper",

  async fetchListings({ limit }) {
    return discoverListingUrls(limit);
  },

  async normalizeListing(url) {
    const detailUrl = String(url);
    await sleep(MIN_DELAY_MS);
    const html = await fetchHtml(detailUrl);
    const raw = parseOnhausListingHtml(detailUrl, html);
    return normalizeOnhausListing(raw);
  },

  validateListing(listing: NormalizedOnhausProperty): ValidationResult {
    const errors: string[] = [];
    if (!listing.title) errors.push("Título ausente.");
    if (!listing.url) errors.push("URL ausente.");
    if (!listing.onhausCode || listing.onhausCode === listing.url) {
      errors.push("Código do imóvel não encontrado — verifique o marker em selectors.ts.");
    }
    if (!listing.city) errors.push("Cidade ausente.");
    return { valid: errors.length === 0, errors };
  },
};
