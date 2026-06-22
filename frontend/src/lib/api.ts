import type {
  FiltrosBusca,
  ImovelEnriquecido,
  RespostaComparativoRegional,
  RespostaEnvelopeImoveis,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(
  path: string,
  params?: Record<string, string>,
): Promise<T> {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value) url.searchParams.set(key, value);
    }
  }

  const res = await fetch(url.toString());

  if (!res.ok) {
    const text = await res.text().catch(() => "Erro desconhecido");
    throw new Error(`API ${res.status}: ${text}`);
  }

  return res.json() as Promise<T>;
}

export async function listarImoveis(
  filtros: FiltrosBusca,
  envelope = false,
  detalhes = false,
): Promise<ImovelEnriquecido[] | RespostaEnvelopeImoveis> {
  return apiFetch("/imoveis/", {
    ...(filtros.estado ? { estado: filtros.estado } : {}),
    ...(filtros.cidade ? { cidade: filtros.cidade } : {}),
    ...(filtros.modalidades ? { modalidades: filtros.modalidades } : {}),
    ...(envelope ? { envelope: "true" } : {}),
    ...(detalhes ? { detalhes: "true" } : {}),
  });
}

export async function listarOportunidades(
  filtros: FiltrosBusca,
  limite = 10,
  detalhes = false,
): Promise<ImovelEnriquecido[]> {
  return apiFetch("/imoveis/oportunidades", {
    ...(filtros.estado ? { estado: filtros.estado } : {}),
    ...(filtros.cidade ? { cidade: filtros.cidade } : {}),
    ...(filtros.modalidades ? { modalidades: filtros.modalidades } : {}),
    limite: String(limite),
    ...(detalhes ? { detalhes: "true" } : {}),
  });
}

export async function comparativoRegional(
  filtros: FiltrosBusca,
  detalhes = false,
): Promise<RespostaComparativoRegional> {
  return apiFetch("/imoveis/comparativo-regional", {
    ...(filtros.estado ? { estado: filtros.estado } : {}),
    ...(filtros.cidade ? { cidade: filtros.cidade } : {}),
    ...(filtros.modalidades ? { modalidades: filtros.modalidades } : {}),
    ...(detalhes ? { detalhes: "true" } : {}),
  });
}

export function formatarMoeda(valor: number): string {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function formatarDesconto(desconto: number): string {
  const sinal = desconto >= 0 ? "" : "+";
  return `${sinal}${desconto.toFixed(1)}%`;
}
