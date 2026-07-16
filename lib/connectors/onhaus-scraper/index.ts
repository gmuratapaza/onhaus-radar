import * as cheerio from "cheerio";
import { fetchHtml } from "./fetch-html";
import { parseOnhausListingHtml } from "./parser";
import { normalizeOnhausListing } from "./normalize";
import { ONHAUS_SELECTORS } from "./selectors";
import { sleep } from "../rate-limit";
import type { NormalizedOnhausProperty, OnhausSourceConnector, ValidationResult } from "../types";

const BASE_URL = process.env.ONHAUS_BASE_URL ?? "https://www.onhaus.com.br";
const MIN_DELAY_MS = Number(process.env.SCRAPER_MIN_DELAY_MS ?? 1500);
const MAX_PAGES = 200; // trava de segurança contra paginação infinita/quebrada

// PLACEHOLDER: caminho e padrão de paginação do índice de busca pública —
// ajustar assim que o domínio real puder ser inspecionado.
async function discoverListingUrls(limit?: number): Promise<string[]> {
  const urls = new Set<string>();

  for (let page = 1; page <= MAX_PAGES; page += 1) {
    const pageUrl = `${BASE_URL}/imoveis?page=${page}`;
    const html = await fetchHtml(pageUrl);
    const $ = cheerio.load(html);
    const links = $(ONHAUS_SELECTORS.listingCardLink)
      .map((_, el) => $(el).attr("href"))
      .get()
      .filter((href): href is string => Boolean(href));

    if (links.length === 0) break;
    for (const href of links) urls.add(new URL(href, BASE_URL).toString());

    if (limit && urls.size >= limit) break;
    if ($(ONHAUS_SELECTORS.pagination.nextPageLink).length === 0) break;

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
    if (!listing.city) errors.push("Cidade ausente — verifique o seletor de cidade.");
    return { valid: errors.length === 0, errors };
  },
};
