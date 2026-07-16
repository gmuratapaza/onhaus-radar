// Rótulos em PT-BR para os valores categóricos do banco (lib/db/schema/enums.ts).
// Mantido separado do schema para não misturar apresentação com persistência.

export const ROLE_LABELS: Record<string, string> = {
  administrador: "Administrador",
  gestor: "Gestor",
  analista: "Analista",
  captador: "Captador",
  visualizador: "Visualizador",
};

export const PROPERTY_STATUS_LABELS: Record<string, string> = {
  active: "Ativo",
  inactive: "Inativo",
  sold: "Vendido",
  removed: "Removido",
};

export const LISTING_STATUS_LABELS: Record<string, string> = {
  active: "Ativo",
  inactive: "Inativo",
  removed: "Removido",
};

export const PURPOSE_LABELS: Record<string, string> = {
  venda: "Venda",
  aluguel: "Aluguel",
  temporada: "Temporada",
};

export const ADVERTISER_TYPE_LABELS: Record<string, string> = {
  owner: "Proprietário",
  agency: "Imobiliária",
  broker: "Corretor",
  construction_company: "Construtora",
  unknown: "Não identificado",
};

export const CONTACT_TYPE_LABELS: Record<string, string> = {
  owner_declared: "Proprietário declarado",
  advertiser: "Anunciante",
  broker: "Corretor",
  agency: "Imobiliária",
  construction_company: "Construtora",
  possible_owner: "Possível proprietário",
  unconfirmed: "Contato não confirmado",
};

export const MATCH_DECISION_LABELS: Record<string, string> = {
  mesmo_imovel: "Mesmo imóvel",
  provavelmente_mesmo: "Provavelmente o mesmo",
  possivel_correspondencia: "Possível correspondência",
  diferentes: "Imóveis diferentes",
  revisao_humana: "Revisão humana",
};

export const COMPARISON_STATUS_LABELS: Record<string, string> = {
  novo: "Novo para a On'Haus",
  ja_na_onhaus: "Já está na On'Haus",
  provavel_duplicado: "Provável duplicado",
  reaparecimento: "Reaparecimento",
  alteracao_relevante: "Alteração relevante",
  dados_insuficientes: "Dados insuficientes",
  revisao_necessaria: "Revisão necessária",
};

export const OPPORTUNITY_STATUS_LABELS: Record<string, string> = {
  nova: "Nova",
  em_analise: "Em análise",
  contato_localizado: "Contato localizado",
  encaminhada_captador: "Encaminhada ao captador",
  contato_realizado: "Contato realizado",
  aguardando_retorno: "Aguardando retorno",
  sem_interesse: "Sem interesse",
  angariado: "Angariado",
  descartado: "Descartado",
  nao_contatar: "Não contatar",
};

export const OPPORTUNITY_PRIORITY_LABELS: Record<string, string> = {
  imediata: "Oportunidade imediata",
  hoje: "Investigar hoje",
  acompanhar: "Acompanhar",
  baixa: "Baixa prioridade",
};

export const SOURCE_TYPE_LABELS: Record<string, string> = {
  onhaus: "On'Haus",
  portal: "Portal",
  agency: "Imobiliária",
  broker: "Corretor",
  other: "Outro",
};

export const INTEGRATION_TYPE_LABELS: Record<string, string> = {
  site_publico: "Site público",
  api: "API",
  xml: "XML",
  csv: "CSV",
  manual: "Importação manual",
  parceiro: "Parceiro",
  webhook: "Webhook",
  mock: "Simulado (dados de exemplo)",
};

export const SOURCE_FREQUENCY_LABELS: Record<string, string> = {
  hourly: "A cada hora",
  daily: "Diária",
  weekly: "Semanal",
  manual: "Manual",
};

export const RADAR_RUN_TYPE_LABELS: Record<string, string> = {
  scrape_onhaus: "Coleta On'Haus",
  scrape_external: "Coleta externa",
  matching: "Comparação/dedup",
  scoring: "Cálculo de score",
  full_pipeline: "Pipeline completo",
};

export const RADAR_RUN_STATUS_LABELS: Record<string, string> = {
  running: "Em execução",
  success: "Concluído",
  partial: "Parcial",
  failed: "Falhou",
};
