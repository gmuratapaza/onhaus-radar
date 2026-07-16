import portalImoveisBrasil from "./mock-external/fixtures/portal-imoveis-brasil.json";
import imobiliariaVistaAlta from "./mock-external/fixtures/imobiliaria-vista-alta.json";
import corretorAutonomo from "./mock-external/fixtures/corretor-autonomo.json";
import { createMockExternalConnector } from "./mock-external";
import { onhausScraperConnector } from "./onhaus-scraper";
import type { NormalizedExternalListing } from "./types";

type FixtureRecord = Omit<NormalizedExternalListing, "sourceId">;

export const MOCK_SOURCE_DEFINITIONS = [
  {
    key: "portal-imoveis-brasil",
    name: "Portal Imóveis Brasil",
    domain: "www.portalimoveisbrasil.com.br",
    sourceType: "portal" as const,
    integrationType: "mock" as const,
    fixture: portalImoveisBrasil as unknown as FixtureRecord[],
  },
  {
    key: "imobiliaria-vista-alta",
    name: "Vista Alta Imóveis",
    domain: "www.vistaaltaimoveis.com.br",
    sourceType: "agency" as const,
    integrationType: "mock" as const,
    fixture: imobiliariaVistaAlta as unknown as FixtureRecord[],
  },
  {
    key: "corretor-autonomo",
    name: "Classificados Imóveis (corretor autônomo)",
    domain: "www.classificadosimoveis.com.br",
    sourceType: "broker" as const,
    integrationType: "mock" as const,
    fixture: corretorAutonomo as unknown as FixtureRecord[],
  },
] as const;

export function buildMockConnector(definition: (typeof MOCK_SOURCE_DEFINITIONS)[number], sourceId: string) {
  return createMockExternalConnector({ key: definition.key, sourceId, fixture: [...definition.fixture] });
}

export const ONHAUS_SOURCE_DEFINITION = {
  key: "onhaus-scraper",
  name: "On'Haus (site próprio)",
  domain: safeHostname(process.env.ONHAUS_BASE_URL ?? "https://www.onhaus.com.br"),
  sourceType: "onhaus" as const,
  integrationType: "site_publico" as const,
};

function safeHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

export { onhausScraperConnector };
