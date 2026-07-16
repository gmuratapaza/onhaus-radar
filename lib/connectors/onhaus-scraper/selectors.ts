// PLACEHOLDER — verificar contra o HTML real do site da On'Haus antes de
// usar em produção. Como o domínio real não foi informado, estes seletores
// são um ponto de partida razoável (padrões comuns em sites de imobiliária)
// e devem ser ajustados assim que o HTML real puder ser inspecionado — sem
// tocar no resto do pipeline (fetch-html.ts, parser.ts, normalize.ts).
export const ONHAUS_SELECTORS = {
  listingCardLink: "a.property-card, a[href*='/imovel/'], a[href*='/imoveis/']",
  pagination: {
    nextPageLink: "a[rel='next'], .pagination .next a, a.next-page",
  },
  detail: {
    title: "h1",
    code: "[data-code], .property-code, .codigo-imovel",
    description: ".property-description, #descricao, .descricao",
    price: ".property-price, [data-price], .preco",
    condominiumFee: "[data-condominium], .condominio",
    iptu: "[data-iptu], .iptu",
    address: ".property-address, [data-address], .endereco",
    neighborhood: "[data-neighborhood], .bairro",
    city: "[data-city], .cidade",
    bedrooms: "[data-bedrooms], .dormitorios",
    suites: "[data-suites], .suites",
    bathrooms: "[data-bathrooms], .banheiros",
    parkingSpaces: "[data-parking], .vagas",
    privateArea: "[data-private-area], .area-privativa",
    totalArea: "[data-total-area], .area-total",
    mainImage: "meta[property='og:image']",
    gallery: ".property-gallery img, .gallery img, .fotos img",
    latitude: "[data-lat]",
    longitude: "[data-lng]",
  },
} as const;
