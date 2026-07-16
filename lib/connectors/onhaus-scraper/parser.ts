import * as cheerio from "cheerio";
import { ONHAUS_SELECTORS } from "./selectors";

export type OnhausParsedListing = ReturnType<typeof parseOnhausListingHtml>;

export function parseOnhausListingHtml(url: string, html: string) {
  const $ = cheerio.load(html);
  const sel = ONHAUS_SELECTORS.detail;

  const text = (selector: string) => $(selector).first().text().trim() || undefined;
  const attr = (selector: string, name: string) => $(selector).first().attr(name)?.trim() || undefined;

  return {
    url,
    title: text(sel.title) ?? "",
    onhausCode: text(sel.code),
    description: text(sel.description),
    priceRaw: text(sel.price),
    condominiumFeeRaw: text(sel.condominiumFee),
    iptuRaw: text(sel.iptu),
    address: text(sel.address),
    neighborhood: text(sel.neighborhood),
    city: text(sel.city),
    bedroomsRaw: text(sel.bedrooms),
    suitesRaw: text(sel.suites),
    bathroomsRaw: text(sel.bathrooms),
    parkingSpacesRaw: text(sel.parkingSpaces),
    privateAreaRaw: text(sel.privateArea),
    totalAreaRaw: text(sel.totalArea),
    mainImage: attr(sel.mainImage, "content"),
    gallery: $(sel.gallery)
      .map((_, el) => $(el).attr("src"))
      .get()
      .filter((src): src is string => Boolean(src)),
    latitudeRaw: attr(sel.latitude, "data-lat"),
    longitudeRaw: attr(sel.longitude, "data-lng"),
  };
}
