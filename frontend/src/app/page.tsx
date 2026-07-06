"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { DashboardComparativo } from "@/components/dashboard-comparativo";
import { FilterSidebar } from "@/components/filter-sidebar";
import { Footer } from "@/components/footer";
import { PropertyGrid } from "@/components/property-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/user-avatar";
import { listarImoveis } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ImovelEnriquecido } from "@/lib/types";
import { useFavorites } from "@/lib/use-favorites";

export default function Home() {
  const { isAuthenticated, isLoading: authLoading, logout, user } = useAuth();
  const { isFavorito, toggleFavorito } = useFavorites();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const ITENS_POR_PAGINA = 12;

  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [modalidades, setModalidades] = useState<string[]>([]);
  const [imoveis, setImoveis] = useState<ImovelEnriquecido[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscou, setBuscou] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [loadingStep, setLoadingStep] = useState("");

  useEffect(() => {
    if (!carregando) return;

    const steps = [
      "Conectando ao portal de leilões da Caixa...",
      "Buscando listagem de editais e modalidades...",
      "Processando lista de imóveis da região...",
      "Fazendo due diligence (ITBI, custos e averbação)...",
      "Calculando score financeiro e análise jurídica...",
      "Quase pronto... consolidando relatório regional...",
    ];

    let current = 0;
    setLoadingStep(steps[0]);

    const timer = setInterval(() => {
      current = (current + 1) % steps.length;
      setLoadingStep(steps[current]);
    }, 2000);

    return () => clearInterval(timer);
  }, [carregando]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(imoveis.length / ITENS_POR_PAGINA),
  );
  const inicio = (pagina - 1) * ITENS_POR_PAGINA;
  const imoveisPaginados = imoveis.slice(inicio, inicio + ITENS_POR_PAGINA);

  const buscar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    setBuscou(true);
    setPagina(1);
    try {
      const resultado = await listarImoveis(
        {
          estado: estado || undefined,
          cidade: cidade || undefined,
          modalidades:
            modalidades.length > 0 ? modalidades.join(",") : undefined,
        },
        false,
        false,
      );
      setImoveis(resultado as ImovelEnriquecido[]);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao buscar imóveis");
      setImoveis([]);
    } finally {
      setCarregando(false);
    }
  }, [estado, cidade, modalidades]);

  if (authLoading) return null;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-dvh bg-background font-body">
      <header className="sticky top-0 z-50 border-b border-outline-variant/30 bg-surface/80 backdrop-blur-xl saturate-180">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-12 py-2">
          <h1 className="font-heading text-2xl font-semibold tracking-tight text-primary">
            RC LEILÕES
          </h1>
          <div className="hidden items-center gap-6 md:flex">
            <nav className="flex items-center gap-6">
              <a
                href="#"
                className="font-sans text-xs font-semibold uppercase tracking-wider text-primary border-b-2 border-primary pb-1"
              >
                Leilões - Imóveis
              </a>
              <a
                href="#"
                className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
              >
                Como Comprar
              </a>
              <a
                href="#"
                className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
              >
                Editais
              </a>
            </nav>
            <div className="mx-2 h-6 w-px bg-outline-variant/30" />
            <div className="flex items-center gap-2">
              <ThemeToggle />
              <Button
                variant="ghost"
                className="flex items-center gap-2 rounded-full"
                onClick={() => router.push("/perfil")}
              >
                <UserAvatar name={user!.nome} size="sm" />
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface">
                  {user?.nome.split(" ")[0]}
                </span>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:px-12">
        <FilterSidebar
          estado={estado}
          cidade={cidade}
          modalidades={modalidades}
          carregando={carregando}
          onEstadoChange={setEstado}
          onCidadeChange={setCidade}
          onModalidadesChange={setModalidades}
          onBuscar={buscar}
        />

        <section className="flex-1">
          {buscou && !carregando && imoveis.length > 0 && (
            <DashboardComparativo imoveis={imoveis} />
          )}
          <PropertyGrid
            imoveis={imoveisPaginados}
            carregando={carregando}
            erro={erro}
            buscou={buscou}
            totalResultados={imoveis.length}
            isFavorito={isFavorito}
            toggleFavorito={toggleFavorito}
            loadingStep={loadingStep}
          />

          {buscou && !carregando && imoveis.length > ITENS_POR_PAGINA && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="sm"
                disabled={pagina <= 1}
                onClick={() => setPagina((p) => Math.max(1, p - 1))}
                className="font-sans text-xs font-semibold uppercase tracking-wider"
              >
                Anterior
              </Button>
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                {pagina} de {totalPaginas}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={pagina >= totalPaginas}
                onClick={() => setPagina((p) => p + 1)}
                className="font-sans text-xs font-semibold uppercase tracking-wider"
              >
                Próxima
              </Button>
            </div>
          )}
        </section>
      </main>

      <Footer className="mt-12" />
    </div>
  );
}
