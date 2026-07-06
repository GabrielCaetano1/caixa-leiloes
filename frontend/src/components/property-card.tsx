"use client";

import {
  AlertTriangle,
  Building,
  FileText,
  Heart,
  MapPin,
  Search,
  Shield,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PropertyModal } from "@/components/property-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatarMoeda } from "@/lib/api";
import type { ImovelEnriquecido } from "@/lib/types";
import { cn } from "@/lib/utils";

function decisaoVariant(decisao: string) {
  if (decisao === "COMPRAR") return "default" as const;
  if (decisao === "ANALISAR") return "secondary" as const;
  return "destructive" as const;
}

function ocupacaoBadge(ocupacao: string) {
  if (ocupacao === "DESOCUPADO")
    return { label: "Desocupado", variant: "default" as const };
  if (ocupacao === "OCUPADO")
    return { label: "Ocupado", variant: "destructive" as const };
  if (ocupacao === "PROVAVELMENTE_OCUPADO")
    return { label: "Prov. Ocupado", variant: "outline" as const };
  return { label: ocupacao, variant: "outline" as const };
}

interface PropertyGridProps {
  imoveis: ImovelEnriquecido[];
  carregando: boolean;
  erro: string | null;
  buscou: boolean;
  totalResultados?: number;
  isFavorito?: (id: string | null | undefined) => boolean;
  toggleFavorito?: (imovel: ImovelEnriquecido) => void;
  loadingStep?: string;
}

function PropertyGrid({
  imoveis,
  carregando,
  erro,
  buscou,
  totalResultados,
  isFavorito,
  toggleFavorito,
  loadingStep,
}: PropertyGridProps) {
  const [modalAberto, setModalAberto] = useState(false);
  const [imovelSelecionado, setImovelSelecionado] =
    useState<ImovelEnriquecido | null>(null);

  const abrirModal = (imovel: ImovelEnriquecido) => {
    setImovelSelecionado(imovel);
    setModalAberto(true);
  };
  if (!buscou && !carregando) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Building className="mb-4 size-12 text-muted-foreground/40" />
        <h3 className="font-heading text-2xl font-semibold text-on-surface">
          Bem-vindo ao RC Leilões!
        </h3>
        <p className="mt-2 font-body text-base text-on-surface-variant">
          Selecione um estado e clique em "Aplicar Filtros" para começar.
        </p>
      </div>
    );
  }

  if (erro) {
    return (
      <div className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
        <AlertTriangle className="size-4 shrink-0" />
        {erro}
      </div>
    );
  }

  if (carregando) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col items-center justify-center p-8 border border-outline-variant/20 rounded-xl bg-surface-container-low/50 backdrop-blur-sm shadow-inner">
          <Building className="mb-3 size-10 text-primary animate-bounce" />
          <h4 className="font-heading text-lg font-semibold text-on-surface">
            Buscando e analisando imóveis...
          </h4>
          <p className="mt-1 font-body text-sm text-on-surface-variant text-center max-w-sm animate-pulse">
            {loadingStep || "Conectando ao portal de leilões da Caixa..."}
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="overflow-hidden">
              <Skeleton className="h-48 rounded-none" />
              <CardHeader>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-6 w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (buscou && imoveis.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <Search className="mb-4 size-12 text-muted-foreground/40" />
        <h3 className="font-heading text-2xl font-semibold text-on-surface">
          Nenhum imóvel encontrado
        </h3>
        <p className="mt-2 font-body text-base text-on-surface-variant">
          Tente alterar os filtros de busca.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="font-heading text-3xl font-semibold text-on-surface">
          Leilões em Destaque
        </h1>
        <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
          {totalResultados ?? imoveis.length} resultado
          {(totalResultados ?? imoveis.length) !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
        {imoveis.map((imovel, index) => (
          <PropertyCard
            key={`${imovel.numero_imovel_caixa}-${index}`}
            imovel={imovel}
            onClick={() => abrirModal(imovel)}
            isFavorito={isFavorito}
            toggleFavorito={toggleFavorito}
          />
        ))}
      </div>

      {imovelSelecionado && (
        <PropertyModal
          imovel={imovelSelecionado}
          open={modalAberto}
          onOpenChange={setModalAberto}
        />
      )}
    </>
  );
}

interface PropertyCardProps {
  imovel: ImovelEnriquecido;
  onClick?: () => void;
  isFavorito?: (id: string | null | undefined) => boolean;
  toggleFavorito?: (imovel: ImovelEnriquecido) => void;
}

function PropertyCard({
  imovel,
  onClick,
  isFavorito,
  toggleFavorito,
}: PropertyCardProps) {
  const favoritado = isFavorito?.(imovel.numero_imovel_caixa) ?? false;
  return (
    <Card
      className="group flex flex-col overflow-hidden border-outline-variant/20 shadow-sm transition-all duration-300 hover:shadow-md cursor-pointer"
      onClick={onClick}
    >
      <div className="relative h-48 overflow-hidden">
        {imovel.imagem_url ? (
          <Image
            src={imovel.imagem_url}
            alt=""
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-110"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-muted">
            <Building className="size-8 text-muted-foreground/40" />
          </div>
        )}
        <div className="absolute top-3 left-3 rounded-sm bg-primary px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-widest text-primary-foreground shadow-sm">
          {imovel.modalidade}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="absolute top-3 right-3 rounded-full bg-card/85 shadow-lg backdrop-blur-md hover:bg-card hover:scale-105 transition-all"
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorito?.(imovel);
          }}
        >
          <Heart
            className={cn(
              "size-4 transition-all duration-300",
              favoritado
                ? "fill-red-500 text-red-500 scale-110"
                : "text-muted-foreground hover:text-red-500",
            )}
          />
        </Button>
      </div>

      <CardHeader>
        <CardTitle className="font-heading text-lg font-semibold leading-snug">
          {imovel.cidade}/{imovel.estado}
        </CardTitle>
        <div className="flex items-center gap-1 text-on-surface-variant">
          <MapPin className="size-3.5" />
          <span className="font-sans text-xs font-medium">
            {imovel.cidade}/{imovel.estado}
          </span>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <div className="flex items-center gap-2">
          <Badge
            variant={decisaoVariant(imovel.decisao)}
            className="text-[10px]"
          >
            {imovel.decisao}
          </Badge>
          <Badge
            variant={ocupacaoBadge(imovel.ocupacao).variant}
            className="text-[10px]"
          >
            {ocupacaoBadge(imovel.ocupacao).label}
          </Badge>
          {imovel.acao_judicial && (
            <Badge variant="destructive" className="text-[10px]">
              Ação Judicial
            </Badge>
          )}
        </div>
      </CardContent>

      <CardFooter className="flex-col items-stretch gap-3 border-t border-outline-variant/30 pt-4">
        <div className="flex items-end justify-between">
          <div>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              {imovel.desconto > 0 ? "Preço" : "Lance Inicial"}
            </span>
            <p className="font-heading text-xl font-bold text-primary">
              {formatarMoeda(imovel.preco)}
            </p>
          </div>
          <Button
            size="sm"
            className="font-sans text-[10px] font-semibold uppercase tracking-wider shadow-sm"
            onClick={onClick}
          >
            <FileText className="size-3" />
            Detalhes
          </Button>
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Avaliação: {formatarMoeda(imovel.avaliacao)}</span>
          <span>Score: {imovel.score_final}</span>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Shield className="size-3 text-muted-foreground" />
          <span
            className={`font-medium ${
              imovel.juridico.risco_juridico === "BAIXO"
                ? "text-emerald-600"
                : imovel.juridico.risco_juridico === "ALTO"
                  ? "text-destructive"
                  : "text-muted-foreground"
            }`}
          >
            Risco: {imovel.juridico.risco_juridico}
          </span>
          {imovel.desconto > 0 && (
            <span className="ml-auto font-semibold text-emerald-600">
              -{imovel.desconto.toFixed(1)}%
            </span>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}

export { PropertyCard, PropertyGrid };
