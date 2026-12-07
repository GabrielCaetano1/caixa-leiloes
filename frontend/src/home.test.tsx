import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { App } from "./app";
import { AuthProvider } from "./lib/auth-context";
import { FavoritesProvider } from "./lib/use-favorites";

const usuario = {
  id: 2,
  nome: "Maria Teste",
  email: "maria@teste.com",
  role: "user",
  ativo: true,
  criado_em: "2026-12-06T21:23:05-03:00",
};

const imovel = {
  titulo: "Apartamento",
  numero_imovel_caixa: "123",
  imagem_url: null,
  estado: "SP",
  cidade: "SAO PAULO",
  cidade_codigo_caixa: null,
  modalidade: "Venda Online",
  codigo_modalidade_caixa: "33",
  preco: 100000,
  avaliacao: 150000,
  ocupacao: "DESOCUPADO",
  link: "https://x",
  possui_condominio: false,
  iptu_pendente: false,
  sem_matricula_atualizada: false,
  acao_judicial: false,
  nao_averbado: false,
  ocupacao_detalhe: null,
  edital: null,
  nao_averbado_detalhe: null,
  indicio_averbacao_positiva: null,
  desconto: 33.3,
  score_financeiro: 50,
  score_final: 55,
  decisao: "ANALISAR",
  financeiro: {
    preco: 100000,
    avaliacao: 150000,
    valor_base: 100000,
    aliquota_itbi_estimada: 0.03,
    itbi: 3000,
    cartorio: 2000,
    certidoes: 500,
    debitos_estimados: 0,
    custo_total: 105500,
    observacoes_financeiras: [],
  },
  juridico: {
    ocupacao: "DESOCUPADO",
    risco_juridico: "BAIXO",
    penalidade_juridica: 0,
    riscos: [],
  },
  documentacao: {
    status_averbacao: "ok",
    alerta_matricula: false,
    resumo: "",
    checklist_cartorio: [],
  },
  mercado: {
    referencia_institucional: {
      tipo: "x",
      valor: 1,
      interpretacao: "y",
      desconto_vs_avaliacao_caixa_pct: 1,
    },
    preco_sobre_avaliacao: 0.66,
    preco: 100000,
  },
  narrativa: { texto: "", fonte: "template", modelo: null, erro: null },
};

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

function mockApi(
  rotas: (metodo: string, caminho: string) => Promise<Response> | null,
) {
  const chamadas: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      const metodo = init?.method ?? "GET";
      chamadas.push(`${metodo} ${url.pathname}${url.search}`);
      if (url.pathname === "/auth/me") return json(usuario);
      return rotas(metodo, url.pathname) ?? json([]);
    }),
  );
  return chamadas;
}

function renderApp(rota: string) {
  return render(
    <MemoryRouter initialEntries={[rota]}>
      <AuthProvider>
        <FavoritesProvider>
          <App />
        </FavoritesProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("home", () => {
  it("sem UF o botão de busca fica desabilitado e nenhuma busca é feita", async () => {
    const chamadas = mockApi(() => null);
    renderApp("/");
    const botoes = await screen.findAllByRole("button", {
      name: /buscar imóveis/i,
    });
    expect(botoes[0]).toBeDisabled();
    expect(chamadas.some((c) => c.startsWith("GET /imoveis/?"))).toBe(false);
  });

  it("favorito do servidor aparece no perfil e remover com falha mantém o item", async () => {
    mockApi((metodo, caminho) => {
      if (caminho === "/imoveis/favoritos" && metodo === "DELETE")
        return json({ detail: "erro" }, 500);
      if (caminho === "/imoveis/favoritos") return json([imovel]);
      return null;
    });
    renderApp("/perfil");
    const coracao = await screen.findByRole("button", {
      name: /remover sao paulo\/sp dos favoritos/i,
    });
    await userEvent.click(coracao);
    expect(
      await screen.findByText(/não foi possível remover/i),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(
        screen.getByRole("button", {
          name: /remover sao paulo\/sp dos favoritos/i,
        }),
      ).toBeInTheDocument(),
    );
  });
});

describe("api", () => {
  it("403 por falta de sessão dispara auth:unauthorized e erros de campo viram texto legível", async () => {
    const { getMe, register } = await import("./lib/api");
    const ouvinte = vi.fn();
    window.addEventListener("auth:unauthorized", ouvinte);
    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        json(
          { detail: "As credenciais de autenticação não foram fornecidas." },
          403,
        ),
      ),
    );
    await expect(getMe()).rejects.toThrow(/credenciais/);
    expect(ouvinte).toHaveBeenCalledTimes(1);

    vi.stubGlobal(
      "fetch",
      vi.fn(() =>
        json({ email: ["Informe um endereço de email válido."] }, 400),
      ),
    );
    await expect(register("A", "x", "123456")).rejects.toThrow(
      "Informe um endereço de email válido.",
    );
    expect(ouvinte).toHaveBeenCalledTimes(1);
    window.removeEventListener("auth:unauthorized", ouvinte);
  });
});
