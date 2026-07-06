import type {
  AdminUpdate,
  FiltrosBusca,
  ImovelEnriquecido,
  MensagemResponse,
  RespostaComparativoRegional,
  RespostaEnvelopeImoveis,
  UserResponse,
  UserUpdate,
} from "./types";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

async function apiFetch<T>(
  path: string,
  params?: Record<string, string>,
  options?: RequestInit,
): Promise<T> {
  const url = new URL(`${API_URL}${path}`);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value) url.searchParams.set(key, value);
    }
  }

  const res = await fetch(url.toString(), {
    credentials: "include",
    ...options,
  });

  if (res.status === 401 && typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("auth:unauthorized"));
  }

  if (!res.ok) {
    let detail = "Erro desconhecido";
    try {
      const body = await res.json();
      detail = body.detail ?? detail;
    } catch {
      detail = await res.text().catch(() => detail);
    }
    throw new Error(detail);
  }

  return res.json() as Promise<T>;
}

// Endpoints de Usuário
export async function login(
  email: string,
  senha: string,
): Promise<UserResponse> {
  return apiFetch("/auth/login", undefined, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });
}

export async function register(
  nome: string,
  email: string,
  senha: string,
): Promise<UserResponse> {
  return apiFetch("/auth/register", undefined, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, email, senha }),
  });
}

export async function logout(): Promise<MensagemResponse> {
  return apiFetch("/auth/logout", undefined, { method: "POST" });
}

export async function getMe(): Promise<UserResponse> {
  return apiFetch("/auth/me");
}

export async function updateMe(data: UserUpdate): Promise<UserResponse> {
  return apiFetch("/auth/me", undefined, {
    method: "PATCH",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" },
  });
}

export async function getUsers(): Promise<UserResponse[]> {
  return apiFetch<UserResponse[]>("/auth/users");
}

export async function adminUpdate(
  userId: number,
  data: AdminUpdate,
): Promise<UserResponse> {
  return apiFetch<UserResponse>(`/auth/users/${userId}`, undefined, {
    method: "PATCH",
    body: JSON.stringify(data),
    headers: { "Content-Type": "application/json" },
  });
}

export async function deleteUser(userId: number): Promise<void> {
  await apiFetch<void>(`/auth/users/${userId}`, undefined, {
    method: "DELETE",
  });
}

// Endpoints de Imóveis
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

// Favoritos no Backend
export async function listarFavoritos(): Promise<ImovelEnriquecido[]> {
  return apiFetch<ImovelEnriquecido[]>("/imoveis/favoritos");
}

export async function favoritar(
  numeroImovelCaixa: string,
  imovel: ImovelEnriquecido,
): Promise<void> {
  await apiFetch<void>("/imoveis/favoritos", undefined, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numero_imovel_caixa: numeroImovelCaixa, imovel }),
  });
}

export async function desfavoritar(numeroImovelCaixa: string): Promise<void> {
  await apiFetch<void>("/imoveis/favoritos", undefined, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numero_imovel_caixa: numeroImovelCaixa }),
  });
}
