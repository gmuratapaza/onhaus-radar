import type { StatusTone } from "@/components/shared/status-badge";

export function propertyStatusTone(status: string): StatusTone {
  switch (status) {
    case "active":
      return "success";
    case "sold":
      return "info";
    case "removed":
      return "danger";
    default:
      return "neutral";
  }
}

export function comparisonStatusTone(status: string): StatusTone {
  switch (status) {
    case "novo":
      return "success";
    case "ja_na_onhaus":
      return "info";
    case "provavel_duplicado":
    case "reaparecimento":
    case "alteracao_relevante":
      return "warning";
    case "revisao_necessaria":
      return "danger";
    default:
      return "neutral";
  }
}

export function opportunityStatusTone(status: string): StatusTone {
  switch (status) {
    case "nova":
    case "em_analise":
    case "contato_localizado":
    case "encaminhada_captador":
      return "info";
    case "contato_realizado":
    case "angariado":
      return "success";
    case "aguardando_retorno":
      return "warning";
    case "nao_contatar":
      return "danger";
    default:
      return "neutral";
  }
}

export function matchDecisionTone(decision: string): StatusTone {
  switch (decision) {
    case "mesmo_imovel":
    case "provavelmente_mesmo":
      return "success";
    case "possivel_correspondencia":
      return "warning";
    case "revisao_humana":
      return "danger";
    default:
      return "neutral";
  }
}

export function radarRunStatusTone(status: string): StatusTone {
  switch (status) {
    case "success":
      return "success";
    case "running":
      return "info";
    case "partial":
      return "warning";
    case "failed":
      return "danger";
    default:
      return "neutral";
  }
}
