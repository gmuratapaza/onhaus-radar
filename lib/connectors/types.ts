// Interface padrão implementada tanto pelo coletor real da On'Haus (páginas
// públicas, cheerio/fetch) quanto pelos conectores simulados de fontes
// externas. Ver docs/connectors.md.

export type NormalizedContact = {
  name?: string;
  phone?: string;
  email?: string;
  whatsapp?: string;
  contactType: string;
  source: string;
  sourceUrl?: string;
  confidence?: number;
};

export type NormalizedExternalListing = {
  sourceId: string;
  externalCode?: string;
  title: string;
  description?: string;
  propertyType: string;
  purpose: "venda" | "aluguel" | "temporada";
  price?: number;
  city: string;
  neighborhood?: string;
  addressText?: string;
  latitude?: number;
  longitude?: number;
  privateArea?: number;
  totalArea?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  advertiserName?: string;
  advertiserType: "owner" | "agency" | "broker" | "construction_company" | "unknown";
  url: string;
  mainImage?: string;
  publicationDate?: string;
  images: string[];
  contacts: NormalizedContact[];
};

export type NormalizedOnhausProperty = {
  onhausCode: string;
  title: string;
  description?: string;
  purpose: "venda" | "aluguel" | "temporada";
  propertyType: string;
  price?: number;
  condominiumFee?: number;
  iptu?: number;
  city: string;
  neighborhood?: string;
  addressText?: string;
  latitude?: number;
  longitude?: number;
  privateArea?: number;
  totalArea?: number;
  bedrooms?: number;
  suites?: number;
  bathrooms?: number;
  parkingSpaces?: number;
  url: string;
  mainImage?: string;
  images: string[];
};

export type ValidationResult = { valid: boolean; errors: string[] };

/**
 * Contrato comum a todos os conectores. `normalizeListing` é assíncrona
 * porque o coletor real da On'Haus só descobre URLs no fetchListings — a
 * normalização é quem busca e faz o parse de cada página de detalhe.
 * Conectores baseados em API/feed/mock (que já recebem o registro completo)
 * simplesmente retornam de forma síncrona.
 */
export interface SourceConnector<TRaw, TOutput> {
  key: string;
  fetchListings(params: { since?: Date; limit?: number }): Promise<TRaw[]>;
  normalizeListing(raw: TRaw): Promise<TOutput> | TOutput;
  validateListing(listing: TOutput): ValidationResult;
}

export type ExternalSourceConnector = SourceConnector<unknown, NormalizedExternalListing>;
export type OnhausSourceConnector = SourceConnector<unknown, NormalizedOnhausProperty>;
