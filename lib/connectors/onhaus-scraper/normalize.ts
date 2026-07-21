import type { NormalizedOnhausProperty } from "../types";
import type { OnhausParsedListing } from "./parser";

function toNumber(raw?: string | number): number | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const value = Number(raw);
  return Number.isFinite(value) && value !== 0 ? value : undefined;
}

function purposeFromRaw(purpose?: string): NormalizedOnhausProperty["purpose"] {
  if (purpose === "aluguel") return "aluguel";
  if (purpose === "temporada") return "temporada";
  return "venda";
}

export function normalizeOnhausListing(parsed: OnhausParsedListing): NormalizedOnhausProperty {
  const { raw, ld, url } = parsed;

  return {
    onhausCode: raw?.code ?? url,
    title: raw?.title ?? ld?.name ?? url,
    description: ld?.description,
    purpose: purposeFromRaw(raw?.purpose),
    propertyType: (raw?.category ?? "imóvel").toLowerCase(),
    price: toNumber(raw?.price),
    condominiumFee: toNumber(raw?.price_condo),
    iptu: toNumber(raw?.price_iptu),
    city: raw?.city ?? "Florianópolis",
    neighborhood: raw?.neighborhood,
    addressText: ld?.address?.streetAddress,
    latitude: toNumber(ld?.geo?.latitude),
    longitude: toNumber(ld?.geo?.longitude),
    privateArea: toNumber(raw?.area_useful),
    totalArea: toNumber(raw?.area_total),
    bedrooms: raw?.bedrooms,
    suites: raw?.suites,
    bathrooms: raw?.bathrooms,
    parkingSpaces: raw?.parking,
    url,
    mainImage: ld?.image?.[0],
    images: ld?.image ?? [],
  };
}
