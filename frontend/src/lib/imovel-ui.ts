import {
  CheckCircle2,
  CircleAlert,
  type LucideIcon,
  XCircle,
} from "lucide-react";
import type { ImovelEnriquecido } from "./types";

type Decisao = ImovelEnriquecido["decisao"];
export type Tom = "success" | "warning" | "danger" | "neutral";

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});
const moedaCentavos = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export const formatarMoeda = (v: number) => moeda.format(v);
export const formatarMoedaExata = (v: number) => moedaCentavos.format(v);
export const formatarPercentual = (v: number, casas = 0) =>
  `${v.toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas })}%`;

/** Classes por tom semântico (fundo suave + texto com contraste AA em claro e escuro). */
export const CLASSE_TOM: Record<Tom, string> = {
  success: "bg-success-soft text-success",
  warning: "bg-warning-soft text-warning",
  danger: "bg-danger-soft text-danger",
  neutral: "bg-muted text-muted-foreground",
};

export const TEXTO_TOM: Record<Tom, string> = {
  success: "text-success",
  warning: "text-warning",
  danger: "text-danger",
  neutral: "text-muted-foreground",
};

export const DECISAO: Record<
  Decisao,
  { label: string; resumo: string; tom: Tom; Icon: LucideIcon }
> = {
  COMPRAR: {
    label: "Comprar",
    resumo: "Boa relação entre desconto e risco.",
    tom: "success",
    Icon: CheckCircle2,
  },
  ANALISAR: {
    label: "Analisar",
    resumo: "Vale estudar com cuidado antes de decidir.",
    tom: "warning",
    Icon: CircleAlert,
  },
  EVITAR: {
    label: "Evitar",
    resumo: "Riscos superam o desconto.",
    tom: "danger",
    Icon: XCircle,
  },
};

export function tomDoRisco(risco: string): Tom {
  const r = risco.toUpperCase();
  if (r === "BAIXO") return "success";
  if (r === "MÉDIO" || r === "MEDIO") return "warning";
  if (r === "ALTO") return "danger";
  return "neutral";
}

const OCUPACAO: Record<string, { label: string; tom: Tom }> = {
  DESOCUPADO: { label: "Desocupado", tom: "success" },
  OCUPADO: { label: "Ocupado", tom: "danger" },
  PROVAVELMENTE_OCUPADO: { label: "Provavelmente ocupado", tom: "warning" },
  DESCONHECIDO: { label: "Ocupação não informada", tom: "neutral" },
};

export function infoOcupacao(ocupacao: string) {
  return OCUPACAO[ocupacao] ?? { label: ocupacao, tom: "neutral" as Tom };
}

/** Score vai de negativo a ~65; normaliza para 0–100 só para desenhar o medidor. */
export function scoreParaPercentual(score: number): number {
  return Math.max(0, Math.min(100, Math.round(((score + 20) / 85) * 100)));
}
