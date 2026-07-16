import type { NormalizedOnhausProperty } from "../types";
import type { OnhausParsedListing } from "./parser";

function parseBRLNumber(raw?: string): number | undefined {
  if (!raw) return undefined;
  const cleaned = raw
    .replace(/[^\d,.-]/g, "")
    .replace(/\.(?=\d{3}(\D|$))/g, "")
    .replace(",", ".");
  const value = Number(cleaned);
  return Number.isFinite(value) ? value : undefined;
}

function parseIntSafe(raw?: string): number | undefined {
  if (!raw) return undefined;
  const value = Number.parseInt(raw.replace(/\D/g, ""), 10);
  return Number.isFinite(value) ? value : undefined;
}

// TODO: assim que o HTML real for inspecionado, derivar purpose/propertyType
// de seletores reais (ou da URL) em vez de valores fixos.
export function normalizeOnhausListing(raw: OnhausParsedListing): NormalizedOnhausProperty {
  return {
    onhausCode: raw.onhausCode ?? raw.url,
    title: raw.title,
    description: raw.description,
    purpose: "venda",
    propertyType: "apartamento",
    price: parseBRLNumber(raw.priceRaw),
    condominiumFee: parseBRLNumber(raw.condominiumFeeRaw),
    iptu: parseBRLNumber(raw.iptuRaw),
    city: raw.city ?? "",
    neighborhood: raw.neighborhood,
    addressText: raw.address,
    latitude: raw.latitudeRaw ? Number(raw.latitudeRaw) : undefined,
    longitude: raw.longitudeRaw ? Number(raw.longitudeRaw) : undefined,
    privateArea: parseBRLNumber(raw.privateAreaRaw),
    totalArea: parseBRLNumber(raw.totalAreaRaw),
    bedrooms: parseIntSafe(raw.bedroomsRaw),
    suites: parseIntSafe(raw.suitesRaw),
    bathrooms: parseIntSafe(raw.bathroomsRaw),
    parkingSpaces: parseIntSafe(raw.parkingSpacesRaw),
    url: raw.url,
    mainImage: raw.mainImage ?? raw.gallery[0],
    images: raw.gallery,
  };
}
