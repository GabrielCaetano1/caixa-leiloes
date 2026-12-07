import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Compass,
  SearchX,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { AppHeader } from "@/components/app-header";
import { DashboardResumo } from "@/components/dashboard-resumo";
import { FilterPanel } from "@/components/filter-panel";
import { Footer } from "@/components/footer";
import { GradeSkeleton, PropertyGrid } from "@/components/property-grid";
import { PropertyModal } from "@/components/property-modal";
import { RequireAuth } from "@/components/require-auth";
import { SectionTitle } from "@/components/section-title";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { listarImoveis } from "@/lib/api";
import type { ImovelEnriquecido } from "@/lib/types";
import { useFavorites } from "@/lib/use-favorites";

const ITENS_POR_PAGINA = 12;

type Estado = "inicial" | "carregando" | "erro" | "pronto";

function Mensagem({
  icone,
  titulo,
  texto,
  children,
}: {
  icone: React.ReactNode;
  titulo: string;
  texto: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
      <span
        className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground"
        aria-hidden="true"
      >
        {icone}
      </span>
      <h2 className="font-heading text-2xl font-semibold">{titulo}</h2>
      <p className="mt-2 max-w-md text-muted-foreground">{texto}</p>
      {children}
    </div>
  );
}

function HomeConteudo() {
  const { isFavorito, toggleFavorito, erro: erroFavoritos } = useFavorites();
  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [modalidades, setModalidades] = useState<string[]>([]);
  const [imoveis, setImoveis] = useState<ImovelEnriquecido[]>([]);
  const [fase, setFase] = useState<Estado>("inicial");
  const [erro, setErro] = useState("");
  const [pagina, setPagina] = useState(1);
  const [filtrosAbertos, setFiltrosAbertos] = useState(false);
  const [selecionado, setSelecionado] = useState<ImovelEnriquecido | null>(
    null,
  );
  const [buscaId, setBuscaId] = useState(0);
  const topoRef = useRef<HTMLDivElement>(null);

  const buscar = useCallback(async () => {
    if (!estado) return;
    setFiltrosAbertos(false);
    setFase("carregando");
    setErro("");
    setPagina(1);
    try {
      const resultado = await listarImoveis(
        {
          estado,
          cidade: cidade.trim() || undefined,
          modalidades: modalidades.join(",") || undefined,
        },
        false,
        false,
      );
      setImoveis(resultado as ImovelEnriquecido[]);
      setBuscaId((n) => n + 1);
      setFase("pronto");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao buscar imóveis.");
      setFase("erro");
    }
  }, [estado, cidade, modalidades]);

  const totalPaginas = Math.max(
    1,
    Math.ceil(imoveis.length / ITENS_POR_PAGINA),
  );
  const visiveis = imoveis.slice(
    (pagina - 1) * ITENS_POR_PAGINA,
    pagina * ITENS_POR_PAGINA,
  );

  const irParaPagina = (p: number) => {
    setPagina(p);
    topoRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const painel = (
    <FilterPanel
      estado={estado}
      cidade={cidade}
      modalidades={modalidades}
      carregando={fase === "carregando"}
      onEstadoChange={setEstado}
      onCidadeChange={setCidade}
      onModalidadesChange={setModalidades}
      onBuscar={buscar}
    />
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <AppHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <SectionTitle
            como="h1"
            eyebrow="Leilões e venda direta"
            titulo={
              <>
                Imóveis da Caixa, <span className="text-gold">analisados.</span>
              </>
            }
            descricao="Escolha o estado e veja custos estimados, risco jurídico e uma decisão sugerida para cada imóvel."
          />
        </motion.div>

        <div className="mt-8 grid gap-8 lg:grid-cols-[19rem_1fr]">
          <aside className="hidden lg:block" aria-label="Filtros">
            <div className="sticky top-24 rounded-3xl border bg-card p-6 shadow-soft">
              <h2 className="mb-5 font-heading text-xl font-semibold">
                Filtros
              </h2>
              {painel}
            </div>
          </aside>

          <section
            aria-label="Resultados"
            ref={topoRef}
            className="min-w-0 scroll-mt-24"
          >
            <div className="mb-5 flex items-center justify-between lg:hidden">
              <p className="text-sm text-muted-foreground">
                {estado ? `Estado: ${estado}` : "Nenhum estado selecionado"}
              </p>
              <Button
                variant="outline"
                className="h-10 gap-2 rounded-xl"
                onClick={() => setFiltrosAbertos(true)}
              >
                <SlidersHorizontal className="size-4" aria-hidden="true" />
                Filtros
              </Button>
            </div>
            <Sheet
              open={filtrosAbertos}
              onOpenChange={setFiltrosAbertos}
              titulo="Filtros"
              lado="bottom"
            >
              {painel}
            </Sheet>

            {erroFavoritos && (
              <p
                role="alert"
                className="mb-4 rounded-xl bg-danger-soft px-4 py-2.5 text-sm text-danger"
              >
                {erroFavoritos}
              </p>
            )}

            <div aria-live="polite" className="sr-only">
              {fase === "carregando" && "Buscando e analisando imóveis."}
              {fase === "pronto" && `${imoveis.length} imóveis encontrados.`}
            </div>

            {fase === "inicial" && (
              <Mensagem
                icone={<Compass className="size-7" />}
                titulo="Comece pelo estado"
                texto="Selecione uma UF nos filtros e clique em “Buscar imóveis”."
              />
            )}

            {fase === "carregando" && <GradeSkeleton />}

            {fase === "erro" && (
              <Mensagem
                icone={<AlertTriangle className="size-7" />}
                titulo="Não foi possível buscar"
                texto={erro}
              >
                <Button className="mt-6 rounded-xl" onClick={buscar}>
                  Tentar de novo
                </Button>
              </Mensagem>
            )}

            {fase === "pronto" && imoveis.length === 0 && (
              <Mensagem
                icone={<SearchX className="size-7" />}
                titulo="Nenhum imóvel encontrado"
                texto="Tente outra cidade ou remova filtros de modalidade."
              />
            )}

            {fase === "pronto" && imoveis.length > 0 && (
              <>
                <DashboardResumo imoveis={imoveis} onAbrir={setSelecionado} />
                <div className="mb-4 flex items-baseline justify-between">
                  <h2 className="font-heading text-2xl font-semibold">
                    Todos os imóveis
                  </h2>
                  <span className="text-sm text-muted-foreground">
                    {imoveis.length} resultado{imoveis.length !== 1 && "s"}
                  </span>
                </div>
                <PropertyGrid
                  chave={`${buscaId}-${pagina}`}
                  imoveis={visiveis}
                  isFavorito={isFavorito}
                  onAbrir={setSelecionado}
                  onToggleFavorito={toggleFavorito}
                />
                {totalPaginas > 1 && (
                  <nav
                    aria-label="Paginação"
                    className="mt-8 flex items-center justify-center gap-3"
                  >
                    <Button
                      variant="outline"
                      className="h-10 gap-1 rounded-xl"
                      disabled={pagina <= 1}
                      onClick={() => irParaPagina(pagina - 1)}
                    >
                      <ChevronLeft className="size-4" aria-hidden="true" />
                      Anterior
                    </Button>
                    <span
                      className="min-w-24 text-center text-sm tabular-nums text-muted-foreground"
                      aria-current="page"
                    >
                      Página {pagina} de {totalPaginas}
                    </span>
                    <Button
                      variant="outline"
                      className="h-10 gap-1 rounded-xl"
                      disabled={pagina >= totalPaginas}
                      onClick={() => irParaPagina(pagina + 1)}
                    >
                      Próxima
                      <ChevronRight className="size-4" aria-hidden="true" />
                    </Button>
                  </nav>
                )}
              </>
            )}
          </section>
        </div>
      </main>
      <Footer />

      {selecionado && (
        <PropertyModal
          imovel={selecionado}
          open
          onOpenChange={(aberto) => !aberto && setSelecionado(null)}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <RequireAuth>
      <HomeConteudo />
    </RequireAuth>
  );
}
