import { Award, Percent, Tag, Trophy } from "lucide-react";
import { motion } from "motion/react";
import { type ReactNode, useMemo } from "react";
import { AnimatedNumber } from "@/components/animated-number";
import { DecisaoBadge } from "@/components/decisao-badge";
import { formatarMoeda, formatarPercentual } from "@/lib/imovel-ui";
import { fadeUp, stagger } from "@/lib/motion";
import type { ImovelEnriquecido } from "@/lib/types";

function mediana(valores: number[]): number {
  if (valores.length === 0) return 0;
  const o = [...valores].sort((a, b) => a - b);
  const m = Math.floor(o.length / 2);
  return o.length % 2 ? o[m] : (o[m - 1] + o[m]) / 2;
}

function Cartao({
  icone,
  rotulo,
  children,
}: {
  icone: ReactNode;
  rotulo: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      variants={fadeUp}
      className="rounded-2xl border bg-card p-4 shadow-soft sm:p-5"
    >
      <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
        <span className="text-gold-foreground" aria-hidden="true">
          {icone}
        </span>
        {rotulo}
      </div>
      <p className="mt-2 font-heading text-2xl font-semibold tabular-nums sm:text-3xl">
        {children}
      </p>
    </motion.div>
  );
}

interface DashboardResumoProps {
  imoveis: ImovelEnriquecido[];
  onAbrir: (imovel: ImovelEnriquecido) => void;
}

export function DashboardResumo({ imoveis, onAbrir }: DashboardResumoProps) {
  const dados = useMemo(() => {
    const n = imoveis.length;
    if (n === 0) return null;
    const descontoMedio = imoveis.reduce((s, i) => s + i.desconto, 0) / n;
    const comprar = imoveis.filter((i) => i.decisao === "COMPRAR").length;
    const top = [...imoveis]
      .sort((a, b) => b.score_final - a.score_final)
      .slice(0, 5);
    const melhor = top[0]?.score_final ?? 1;
    return {
      n,
      descontoMedio,
      comprar,
      precoMediano: mediana(imoveis.map((i) => i.preco).filter((p) => p > 0)),
      top,
      escala: Math.max(1, melhor),
    };
  }, [imoveis]);

  if (!dados) return null;

  return (
    <section aria-label="Resumo da busca" className="mb-8 space-y-4">
      <motion.div
        variants={stagger(0.07)}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 gap-3 lg:grid-cols-4"
      >
        <Cartao icone={<Tag className="size-4" />} rotulo="Imóveis">
          <AnimatedNumber value={dados.n} />
        </Cartao>
        <Cartao icone={<Percent className="size-4" />} rotulo="Desconto médio">
          <AnimatedNumber
            value={dados.descontoMedio}
            format={(v) => formatarPercentual(v, 1)}
          />
        </Cartao>
        <Cartao icone={<Award className="size-4" />} rotulo="Preço mediano">
          <AnimatedNumber value={dados.precoMediano} format={formatarMoeda} />
        </Cartao>
        <Cartao
          icone={<Trophy className="size-4" />}
          rotulo="Sugeridos p/ compra"
        >
          <AnimatedNumber value={dados.comprar} />
        </Cartao>
      </motion.div>

      <div className="rounded-2xl border bg-card p-4 shadow-soft sm:p-5">
        <h2 className="font-heading text-lg font-semibold">
          Melhores oportunidades
        </h2>
        <ol className="mt-3 space-y-1">
          {dados.top.map((i, idx) => (
            <li key={i.numero_imovel_caixa ?? idx}>
              <button
                type="button"
                onClick={() => onAbrir(i)}
                className="group grid w-full grid-cols-[1.5rem_1fr_auto] items-center gap-3 rounded-xl px-2 py-2 text-left transition-colors hover:bg-muted"
              >
                <span className="text-sm font-semibold text-gold-foreground tabular-nums">
                  {idx + 1}
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">
                    {i.cidade}/{i.estado} · {formatarMoeda(i.preco)}
                  </span>
                  <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.span
                      className="block h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{
                        width: `${Math.max(4, Math.min(100, (i.score_final / dados.escala) * 100))}%`,
                      }}
                      transition={{
                        delay: 0.2 + idx * 0.06,
                        duration: 0.7,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    />
                  </span>
                </span>
                <DecisaoBadge decisao={i.decisao} />
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
