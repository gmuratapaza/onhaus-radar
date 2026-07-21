import { extractCodeFromUrl } from "./selectors";

type RawPropertyObject = {
  code?: string;
  title?: string;
  purpose?: string;
  category?: string;
  price?: string;
  price_condo?: string;
  price_iptu?: string;
  city?: string;
  neighborhood?: string;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parking?: number;
  area_useful?: string;
  area_total?: string;
};

type OnhausJsonLd = {
  name?: string;
  description?: string;
  image?: string[];
  address?: { streetAddress?: string; addressLocality?: string; postalCode?: string };
  geo?: { latitude?: number; longitude?: number };
};

export type OnhausParsedListing = {
  url: string;
  raw?: RawPropertyObject;
  ld?: OnhausJsonLd;
};

/** Extrai o objeto JSON plano do imóvel (escapado dentro do flight stream do
 * Next.js), ancorado pelo código do imóvel para não pegar imóveis
 * relacionados que aparecem mais adiante na mesma página. */
function extractRawPropertyObject(html: string, code: string): RawPropertyObject | undefined {
  const codeToken = `\\"code\\":\\"${code}\\"`;
  const codeIdx = html.indexOf(codeToken);
  if (codeIdx < 0) return undefined;

  const objStart = html.lastIndexOf('{\\"id\\":\\"', codeIdx);
  if (objStart < 0) return undefined;

  const tail = html.slice(codeIdx, codeIdx + 5_000);
  const featuredMatch = tail.match(/,\\"featured\\":(?:true|false)\}/);
  if (!featuredMatch || featuredMatch.index === undefined) return undefined;
  const objEnd = codeIdx + featuredMatch.index + featuredMatch[0].length;

  const escapedWindow = html.slice(objStart, objEnd);
  try {
    const unescaped = JSON.parse(`"${escapedWindow}"`);
    return JSON.parse(unescaped);
  } catch {
    return undefined;
  }
}

function extractJsonLd(html: string): OnhausJsonLd | undefined {
  const marker = '"@type":"RealEstateListing"';
  const idx = html.indexOf(marker);
  if (idx < 0) return undefined;

  const scriptStart = html.lastIndexOf("<script", idx);
  if (scriptStart < 0) return undefined;
  const contentStart = html.indexOf(">", scriptStart) + 1;
  const contentEnd = html.indexOf("</script>", contentStart);
  if (contentEnd < 0) return undefined;

  try {
    return JSON.parse(html.slice(contentStart, contentEnd));
  } catch {
    return undefined;
  }
}

export function parseOnhausListingHtml(url: string, html: string): OnhausParsedListing {
  const code = extractCodeFromUrl(url);
  const raw = code ? extractRawPropertyObject(html, code) : undefined;
  const ld = extractJsonLd(html);
  return { url, raw, ld };
}
