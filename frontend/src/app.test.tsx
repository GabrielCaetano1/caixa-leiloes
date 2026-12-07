import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "./app";
import { PropertyImage } from "./components/property-image";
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

function json(body: unknown, status = 200) {
  return Promise.resolve(
    new Response(JSON.stringify(body), {
      status,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

/** Simula a API: /auth/me responde conforme `logado`; demais rotas devolvem listas vazias. */
function mockApi(logado: boolean) {
  const chamadas: string[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      const url = new URL(String(input));
      chamadas.push(`${init?.method ?? "GET"} ${url.pathname}${url.search}`);
      if (url.pathname === "/auth/me") {
        return logado
          ? json(usuario)
          : json(
              {
                detail: "As credenciais de autenticação não foram fornecidas.",
              },
              403,
            );
      }
      return json([]);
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

beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("rotas e guard de autenticação", () => {
  it("visitante na home é levado para /login", async () => {
    const chamadas = mockApi(false);
    renderApp("/");
    expect(await screen.findAllByText(/entrar/i)).not.toHaveLength(0);
    expect(chamadas).toContain("GET /auth/me");
    expect(chamadas.some((c) => c.startsWith("GET /imoveis"))).toBe(false);
  });

  it("visitante em /perfil é levado para /login", async () => {
    mockApi(false);
    renderApp("/perfil");
    expect(await screen.findAllByText(/entrar/i)).not.toHaveLength(0);
  });

  it("usuário logado vê o próprio nome em /perfil", async () => {
    mockApi(true);
    renderApp("/perfil");
    expect(await screen.findByText("Maria Teste")).toBeInTheDocument();
  });

  it("usuário logado em /login vai para a home", async () => {
    mockApi(true);
    renderApp("/login");
    await waitFor(() =>
      expect(screen.queryByText(/criar conta/i)).not.toBeInTheDocument(),
    );
  });

  it("rota desconhecida cai na home (e daí no login para visitante)", async () => {
    mockApi(false);
    renderApp("/nao-existe");
    expect(await screen.findAllByText(/entrar/i)).not.toHaveLength(0);
  });

  it("chama a API configurada (padrão: backend Java na 8080) com credenciais", async () => {
    mockApi(false);
    renderApp("/login");
    await waitFor(() => expect(fetch).toHaveBeenCalled());
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(String(url)).toBe("http://localhost:8080/auth/me");
    expect(init?.credentials).toBe("include");
  });
});

describe("PropertyImage", () => {
  it("mostra a imagem e cai no placeholder se ela falhar ao carregar", () => {
    const { container } = render(
      <PropertyImage src="https://exemplo.invalid/x.jpg" alt="Casa" />,
    );
    const img = screen.getByAltText("Casa");
    expect(img).toHaveAttribute("referrerpolicy", "no-referrer");
    fireEvent.error(img);
    expect(screen.queryByAltText("Casa")).not.toBeInTheDocument();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });

  it("sem URL mostra direto o placeholder", () => {
    const { container } = render(<PropertyImage src={null} alt="Casa" />);
    expect(container.querySelector("img")).toBeNull();
    expect(container.querySelector("svg")).toBeInTheDocument();
  });
});
