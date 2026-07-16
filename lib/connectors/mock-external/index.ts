import type { ExternalSourceConnector, NormalizedExternalListing, ValidationResult } from "../types";

type FixtureRecord = Omit<NormalizedExternalListing, "sourceId"> & { externalCode?: string | null };

/** Conector simulado — cadastro de exemplo (portais/imobiliárias/corretores)
 * usado enquanto não há integrações reais com fontes externas. Implementa o
 * mesmo contrato SourceConnector do coletor real, então trocar por uma
 * integração real (API/XML/CSV) no futuro não exige mudar o pipeline. */
export function createMockExternalConnector(options: {
  key: string;
  sourceId: string;
  fixture: FixtureRecord[];
}): ExternalSourceConnector {
  return {
    key: options.key,

    async fetchListings({ limit }) {
      return limit ? options.fixture.slice(0, limit) : options.fixture;
    },

    normalizeListing(raw) {
      const record = raw as FixtureRecord;
      return {
        ...record,
        sourceId: options.sourceId,
        externalCode: record.externalCode ?? undefined,
      };
    },

    validateListing(listing): ValidationResult {
      const errors: string[] = [];
      if (!listing.title) errors.push("Título ausente.");
      if (!listing.url) errors.push("URL ausente.");
      if (!listing.city) errors.push("Cidade ausente.");
      if (!listing.sourceId) errors.push("sourceId ausente.");
      return { valid: errors.length === 0, errors };
    },
  };
}
