"use client";

import { Heart, User } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { FilterSidebar } from "@/components/filter-sidebar";
import { Footer } from "@/components/footer";
import { PropertyGrid } from "@/components/property-card";
import { listarImoveis } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ImovelEnriquecido } from "@/lib/types";

export default function Home() {
  const { isAuthenticated, isLoading: authLoading, logout, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [imoveis, setImoveis] = useState<ImovelEnriquecido[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscou, setBuscou] = useState(false);

  const buscar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    setBuscou(true);
    try {
      const resultado = await listarImoveis(
        {
          estado: estado || undefined,
          cidade: cidade || undefined,
          modalidades: modalidade || undefined,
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
  }, [estado, cidade, modalidade]);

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
                Leilões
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
              <Button variant="ghost" size="icon" className="rounded-full">
                <Heart className="size-5 text-primary" />
              </Button>
              <Button
                variant="ghost"
                className="flex items-center gap-2 rounded-full"
              >
                <User className="size-5 text-primary" />
                <span className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface">
                  {user?.nome ?? "Acessar Conta"}
                </span>
              </Button>
              <Button
                variant="ghost"
                onClick={logout}
                className="font-sans text-xs font-semibold uppercase tracking-wider text-outline hover:text-primary"
              >
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 md:flex-row md:px-12">
        <FilterSidebar
          estado={estado}
          cidade={cidade}
          modalidade={modalidade}
          carregando={carregando}
          onEstadoChange={setEstado}
          onCidadeChange={setCidade}
          onModalidadeChange={setModalidade}
          onBuscar={buscar}
        />

        <section className="flex-1">
          <PropertyGrid
            imoveis={imoveis}
            carregando={carregando}
            erro={erro}
            buscou={buscou}
          />
        </section>
      </main>

      <Footer className="mt-12" />
    </div>
  );
}
