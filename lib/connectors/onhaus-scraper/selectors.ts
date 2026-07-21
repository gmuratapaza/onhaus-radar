// Config de extração do site real da On'Haus (onhausimob.com.br).
// Site Next.js (App Router). Cada página de imóvel embute dois blocos de
// dados estruturados que combinamos na extração:
// 1) um objeto JSON plano (id/code/category/price/bedrooms/suites/etc.) no
//    flight stream, escapado como string — é a fonte mais completa
//    (categoria, condomínio, IPTU, suítes, cidade/bairro separados);
// 2) um <script type="application/ld+json"> schema.org RealEstateListing,
//    JSON válido direto no HTML — usado para geo (lat/lng), endereço e
//    galeria de fotos, que não vêm no objeto plano.
export const ONHAUS_SCRAPER_CONFIG = {
  searchPath: "/imoveis?negocio=comprar",
  pageParam: "pagina",
  // Links de imóvel na busca: href="/imoveis/<slug>-<codigo>" (só path, sem querystring).
  listingLinkPattern: /href="(\/imoveis\/[a-z0-9-]+-\d+)"/gi,
} as const;

/** Extrai o código numérico do imóvel a partir da URL de detalhe (sufixo). */
export function extractCodeFromUrl(url: string): string | undefined {
  const match = url.match(/-(\d+)\/?$/);
  return match?.[1];
}
