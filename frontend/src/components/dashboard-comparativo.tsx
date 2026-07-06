"use client";

import {
  Award,
  BarChart3,
  ChevronDown,
  ChevronUp,
  Landmark,
  TrendingDown,
} from "lucide-react";
import { useMemo, useState } from "react";
import { formatarMoeda } from "@/lib/api";
import type { ImovelEnriquecido } from "@/lib/types";

interface DashboardComparativoProps {
  imoveis: ImovelEnriquecido[];
}

function obterMediana(valores: number[]): number {
  if (valores.length === 0) return 0;
  const ordenados = [...valores].sort((a, b) => a - b);
  const meio = Math.floor(ordenados.length / 2);
  if (ordenados.length % 2 !== 0) {
    return ordenados[meio];
  }
  return (ordenados[meio - 1] + ordenados[meio]) / 2;
}

export function DashboardComparativo({ imoveis }: DashboardComparativoProps) {
  const [expandido, setExpandido] = useState(true);
  const stats = useMemo(() => {
    if (imoveis.length === 0) return null;

    const precos = imoveis.map((i) => i.preco).filter((p) => p > 0);
    const avaliacoes = imoveis.map((i) => i.avaliacao).filter((a) => a > 0);
    const descontos = imoveis.map((i) => i.desconto);
    const scores = imoveis.map((i) => i.score_final);

    const precoMediano = obterMediana(precos);
    const avaliacaoMediana = obterMediana(avaliacoes);

    const descontoMedio =
      descontos.reduce((a, b) => a + b, 0) / descontos.length;
    const scoreMedio = scores.reduce((a, b) => a + b, 0) / scores.length;

    // Top 5 oportunidades por desconto
    const topOportunidades = [...imoveis]
      .sort((a, b) => b.desconto - a.desconto)
      .slice(0, 5);

    return {
      quantidade: imoveis.length,
      precoMediano,
      avaliacaoMediana,
      descontoMedio,
      scoreMedio,
      topOportunidades,
    };
  }, [imoveis]);

  if (!stats) return null;

  return (
    <div className="mb-8 space-y-6 animate-in fade-in slide-in-from-top-4 duration-500">
      {/* Grid de Cards de Métricas */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Analisados */}
        <div className="flex items-center gap-4 rounded-xl border border-outline-variant/20 bg-surface-container-low p-5 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Landmark className="size-5" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              Total Analisados
            </span>
            <p className="font-heading text-2xl font-bold text-on-surface">
              {stats.quantidade}
            </p>
          </div>
        </div>

        {/* Desconto Médio */}
        <div className="flex items-center gap-4 rounded-xl border border-outline-variant/20 bg-surface-container-low p-5 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-lg bg-emerald-100 text-emerald-700">
            <TrendingDown className="size-5" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              Desconto Médio
            </span>
            <p className="font-heading text-2xl font-bold text-emerald-600">
              {stats.descontoMedio.toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Preço Mediano */}
        <div className="flex items-center gap-4 rounded-xl border border-outline-variant/20 bg-surface-container-low p-5 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700">
            <BarChart3 className="size-5" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              Preço Mediano
            </span>
            <p className="font-heading text-xl font-bold text-on-surface">
              {formatarMoeda(stats.precoMediano)}
            </p>
          </div>
        </div>

        {/* Score Médio */}
        <div className="flex items-center gap-4 rounded-xl border border-outline-variant/20 bg-surface-container-low p-5 shadow-sm">
          <div className="flex size-10 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
            <Award className="size-5" />
          </div>
          <div>
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              Score Médio Região
            </span>
            <p className="font-heading text-2xl font-bold text-amber-600">
              {stats.scoreMedio.toFixed(0)}/100
            </p>
          </div>
        </div>
      </div>

      {/* Gráfico SVG/HTML dos Top Descontos */}
      <div className="rounded-xl border border-outline-variant/20 bg-surface-container-low p-6 shadow-sm">
        <button
          type="button"
          onClick={() => setExpandido(!expandido)}
          className="flex w-full items-center justify-between font-heading text-lg font-semibold text-on-surface hover:cursor-pointer group focus:outline-none"
        >
          <span>Top 5 Maiores Descontos da Região</span>
          {expandido ? (
            <ChevronUp className="size-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          ) : (
            <ChevronDown className="size-5 text-on-surface-variant group-hover:text-primary transition-colors" />
          )}
        </button>
        {expandido && (
          <div className="mt-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
            {stats.topOportunidades.map((imovel, index) => {
              const pctPreco = (imovel.preco / imovel.avaliacao) * 100;
              return (
                <div
                  key={`${imovel.numero_imovel_caixa}-${index}`}
                  className="space-y-1.5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-sm gap-1">
                    <span className="font-medium text-on-surface truncate max-w-full sm:max-w-md">
                      {imovel.cidade}/{imovel.estado} — {imovel.modalidade}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-muted-foreground text-xs">
                        {formatarMoeda(imovel.preco)} vs{" "}
                        {formatarMoeda(imovel.avaliacao)}
                      </span>
                      <span className="font-semibold text-emerald-600">
                        -{imovel.desconto.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="relative h-6 w-full overflow-hidden rounded-md bg-muted/50 border border-outline-variant/10">
                    {/* Barra de desconto (verde) */}
                    <div
                      className="absolute top-0 left-0 h-full bg-emerald-500/20 border-r-2 border-emerald-500 transition-all duration-500"
                      style={{ width: `${imovel.desconto}%` }}
                    />
                    {/* Proporção preço/avaliação (azul) */}
                    <div
                      className="absolute top-0 right-0 h-full bg-primary/10 border-l border-primary/20 transition-all duration-500 flex items-center justify-end pr-2.5"
                      style={{ width: `${pctPreco}%` }}
                    >
                      <span className="text-[10px] font-semibold text-primary/80">
                        Preço: {pctPreco.toFixed(0)}% da Avaliação
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
