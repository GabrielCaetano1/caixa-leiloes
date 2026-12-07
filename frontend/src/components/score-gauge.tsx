import { motion } from "motion/react";
import { AnimatedNumber } from "@/components/animated-number";
import { DECISAO, scoreParaPercentual } from "@/lib/imovel-ui";
import type { ImovelEnriquecido } from "@/lib/types";

const COR: Record<string, string> = {
  success: "var(--success)",
  warning: "var(--warning)",
  danger: "var(--danger)",
};

/** Medidor semicircular do score final; o arco anima de 0 até o valor. */
export function ScoreGauge({
  score,
  decisao,
}: {
  score: number;
  decisao: ImovelEnriquecido["decisao"];
}) {
  const pct = scoreParaPercentual(score);
  const raio = 52;
  const comprimento = Math.PI * raio;
  const cor = COR[DECISAO[decisao].tom] ?? "var(--primary)";
  return (
    <div
      className="relative mx-auto w-40"
      role="img"
      aria-label={`Score final ${score}, decisão ${DECISAO[decisao].label}`}
    >
      <svg
        viewBox="0 0 120 68"
        className="w-full overflow-visible"
        aria-hidden="true"
      >
        <path
          d="M8 62 A52 52 0 0 1 112 62"
          fill="none"
          stroke="var(--muted)"
          strokeWidth="10"
          strokeLinecap="round"
        />
        <motion.path
          d="M8 62 A52 52 0 0 1 112 62"
          fill="none"
          stroke={cor}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={comprimento}
          initial={{ strokeDashoffset: comprimento }}
          animate={{ strokeDashoffset: comprimento * (1 - pct / 100) }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <div className="absolute inset-x-0 bottom-0 text-center">
        <p className="font-heading text-3xl font-semibold tabular-nums leading-none">
          <AnimatedNumber value={score} />
        </p>
        <p className="mt-1 text-xs text-muted-foreground">score final</p>
      </div>
    </div>
  );
}
