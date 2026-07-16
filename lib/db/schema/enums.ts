// Fonte única de verdade para os valores categóricos do banco. Cada array vira
// tanto o CHECK constraint da tabela (via checkIn, em helpers.ts) quanto o
// schema Zod correspondente em lib/validations — não duplique estes valores.

export const USER_ROLES = [
  "administrador",
  "gestor",
  "analista",
  "captador",
  "visualizador",
] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const ROLE_RANK: Record<UserRole, number> = {
  visualizador: 1,
  captador: 2,
  analista: 3,
  gestor: 4,
  administrador: 5,
};

export const PROPERTY_STATUS = ["active", "inactive", "sold", "removed"] as const;
export const LISTING_STATUS = ["active", "inactive", "removed"] as const;

export const PURPOSE = ["venda", "aluguel", "temporada"] as const;

export const ADVERTISER_TYPE = [
  "owner",
  "agency",
  "broker",
  "construction_company",
  "unknown",
] as const;

export const CONTACT_TYPE = [
  "owner_declared",
  "advertiser",
  "broker",
  "agency",
  "construction_company",
  "possible_owner",
  "unconfirmed",
] as const;

export const MATCH_DECISION = [
  "mesmo_imovel",
  "provavelmente_mesmo",
  "possivel_correspondencia",
  "diferentes",
  "revisao_humana",
] as const;

export const COMPARISON_STATUS = [
  "novo",
  "ja_na_onhaus",
  "provavel_duplicado",
  "reaparecimento",
  "alteracao_relevante",
  "dados_insuficientes",
  "revisao_necessaria",
] as const;

export const OPPORTUNITY_STATUS = [
  "nova",
  "em_analise",
  "contato_localizado",
  "encaminhada_captador",
  "contato_realizado",
  "aguardando_retorno",
  "sem_interesse",
  "angariado",
  "descartado",
  "nao_contatar",
] as const;

export const OPPORTUNITY_PRIORITY = ["imediata", "hoje", "acompanhar", "baixa"] as const;

export const SOURCE_TYPE = ["onhaus", "portal", "agency", "broker", "other"] as const;

export const INTEGRATION_TYPE = [
  "site_publico",
  "api",
  "xml",
  "csv",
  "manual",
  "parceiro",
  "webhook",
  "mock",
] as const;

export const SOURCE_FREQUENCY = ["hourly", "daily", "weekly", "manual"] as const;

export const RADAR_RUN_TYPE = [
  "scrape_onhaus",
  "scrape_external",
  "matching",
  "scoring",
  "full_pipeline",
] as const;

export const RADAR_RUN_STATUS = ["running", "success", "partial", "failed"] as const;

export const PRICE_HISTORY_ORIGIN = ["onhaus", "external"] as const;

export const SCORE_WEIGHT_DIRECTION = ["positive", "negative"] as const;

export const IMAGE_SOURCE_TYPE = ["onhaus", "external"] as const;
