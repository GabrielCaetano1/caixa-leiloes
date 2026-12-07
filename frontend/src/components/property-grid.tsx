import { motion } from "motion/react";
import { PropertyCard } from "@/components/property-card";
import { Skeleton } from "@/components/ui/skeleton";
import { stagger } from "@/lib/motion";
import type { ImovelEnriquecido } from "@/lib/types";

export function GradeSkeleton() {
  return (
    <div
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
      aria-hidden="true"
    >
      {["a", "b", "c", "d", "e", "f"].map((k) => (
        <div key={k} className="overflow-hidden rounded-2xl border bg-card">
          <Skeleton className="aspect-[4/3] rounded-none" />
          <div className="space-y-3 p-4">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-7 w-1/3" />
          </div>
        </div>
      ))}
    </div>
  );
}

interface PropertyGridProps {
  imoveis: ImovelEnriquecido[];
  isFavorito: (id: string | null | undefined) => boolean;
  onAbrir: (imovel: ImovelEnriquecido) => void;
  onToggleFavorito: (imovel: ImovelEnriquecido) => void;
  /** Muda a cada nova página/busca para reiniciar a animação de entrada. */
  chave: string;
}

export function PropertyGrid({
  imoveis,
  isFavorito,
  onAbrir,
  onToggleFavorito,
  chave,
}: PropertyGridProps) {
  return (
    <motion.div
      key={chave}
      variants={stagger(0.05)}
      initial="hidden"
      animate="show"
      className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3"
    >
      {imoveis.map((imovel, i) => (
        <PropertyCard
          key={imovel.numero_imovel_caixa ?? i}
          imovel={imovel}
          favoritado={isFavorito(imovel.numero_imovel_caixa)}
          onAbrir={onAbrir}
          onToggleFavorito={onToggleFavorito}
        />
      ))}
    </motion.div>
  );
}
