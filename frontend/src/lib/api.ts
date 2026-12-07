import { API_URL } from "./config";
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

async function lerErro(res: Response): Promise<string> {
  const padrao = "Não foi possível concluir a operação.";
  try {
    const body = await res.json();
    if (typeof body?.detail === "string") return body.detail;
    // Erros de campo no formato {campo: ["mensagem"]}
    const msgs = Object.values(body ?? {})
      .flat()
      .filter((m) => typeof m === "string");
    return msgs.length ? (msgs as string[]).join(" ") : padrao;
  } catch {
    return padrao;
  }
}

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

  if (!res.ok) {
    const detail = await lerErro(res);
    // O backend responde 403 (não 401) quando não há sessão válida.
    const semSessao =
      res.status === 401 ||
      (res.status === 403 && /credenciais de autentica/i.test(detail));
    if (semSessao && path !== "/auth/login" && typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("auth:unauthorized"));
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

export async function favoritar(numeroImovelCaixa: string): Promise<void> {
  await apiFetch<void>("/imoveis/favoritos", undefined, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numero_imovel_caixa: numeroImovelCaixa }),
  });
}

export async function desfavoritar(numeroImovelCaixa: string): Promise<void> {
  await apiFetch<void>("/imoveis/favoritos", undefined, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ numero_imovel_caixa: numeroImovelCaixa }),
  });
}
