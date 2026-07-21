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

// O Next.js entrega o flight stream em vários `self.__next_f.push([1,"..."])`
// e, quando o payload é grande, um mesmo objeto pode ficar partido entre dois
// pushes consecutivos — juntamos todos os pedaços antes de procurar qualquer
// coisa, senão o meio do JSON some no corte entre um <script> e o próximo.
const FLIGHT_CHUNK_PATTERN = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;

function reconstructFlightStream(html: string): string {
  let text = "";
  for (const match of html.matchAll(FLIGHT_CHUNK_PATTERN)) {
    try {
      text += JSON.parse(match[1]);
    } catch {
      // pedaço não é uma string JSON válida (binário/ref) — ignora e segue.
    }
  }
  return text;
}

/** Extrai o objeto JSON plano do imóvel (escapado dentro do flight stream do
 * Next.js), ancorado pelo código do imóvel para não pegar imóveis
 * relacionados que aparecem mais adiante na mesma página. */
function extractRawPropertyObject(flightStream: string, code: string): RawPropertyObject | undefined {
  const codeToken = `"code":"${code}"`;
  const codeIdx = flightStream.indexOf(codeToken);
  if (codeIdx < 0) return undefined;

  const objStart = flightStream.lastIndexOf('{"id":"', codeIdx);
  if (objStart < 0) return undefined;

  const tail = flightStream.slice(codeIdx, codeIdx + 5_000);
  const featuredMatch = tail.match(/,"featured":(?:true|false)\}/);
  if (!featuredMatch || featuredMatch.index === undefined) return undefined;
  const objEnd = codeIdx + featuredMatch.index + featuredMatch[0].length;

  try {
    return JSON.parse(flightStream.slice(objStart, objEnd));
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
  const raw = code ? extractRawPropertyObject(reconstructFlightStream(html), code) : undefined;
  const ld = extractJsonLd(html);
  return { url, raw, ld };
}
