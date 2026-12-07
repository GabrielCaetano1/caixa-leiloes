import { Heart, MapPin } from "lucide-react";
import { motion } from "motion/react";
import { DecisaoBadge } from "@/components/decisao-badge";
import { OcupacaoBadge } from "@/components/ocupacao-badge";
import { PropertyImage } from "@/components/property-image";
import {
  formatarMoeda,
  formatarPercentual,
  TEXTO_TOM,
  tomDoRisco,
} from "@/lib/imovel-ui";
import { fadeUp } from "@/lib/motion";
import type { ImovelEnriquecido } from "@/lib/types";
import { cn } from "@/lib/utils";

interface PropertyCardProps {
  imovel: ImovelEnriquecido;
  favoritado: boolean;
  onAbrir: (imovel: ImovelEnriquecido) => void;
  onToggleFavorito: (imovel: ImovelEnriquecido) => void;
}

/**
 * O card inteiro é clicável por um botão "esticado" sobre o conteúdo (um único alvo de foco),
 * e o coração fica acima dele, como irmão — sem botão dentro de botão.
 */
export function PropertyCard({
  imovel,
  favoritado,
  onAbrir,
  onToggleFavorito,
}: PropertyCardProps) {
  const local = `${imovel.cidade}/${imovel.estado}`;
  const titulo = `${imovel.modalidade} em ${local}`;
  return (
    <motion.article
      variants={fadeUp}
      whileHover={{ y: -4 }}
      transition={{ type: "spring", stiffness: 400, damping: 30 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border bg-card shadow-soft transition-shadow hover:shadow-lift focus-within:ring-3 focus-within:ring-ring/50"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <PropertyImage
          src={imovel.imagem_url}
          alt=""
          className="transition-transform duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium backdrop-blur">
          {imovel.modalidade}
        </span>
        <DecisaoBadge
          decisao={imovel.decisao}
          className="absolute bottom-3 left-3 shadow-soft"
        />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-heading text-lg font-semibold leading-snug">
            <button
              type="button"
              onClick={() => onAbrir(imovel)}
              aria-label={`Ver análise de ${titulo}`}
              className="outline-none after:absolute after:inset-0 after:content-['']"
            >
              {local}
            </button>
          </h3>
          <p className="mt-1 flex items-start gap-1.5 text-sm text-muted-foreground">
            <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
            {imovel.titulo || imovel.modalidade}
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <OcupacaoBadge ocupacao={imovel.ocupacao} />
          {imovel.acao_judicial && (
            <span className="inline-flex items-center rounded-full bg-danger-soft px-2.5 py-1 text-xs font-medium text-danger">
              Ação judicial
            </span>
          )}
        </div>

        <div className="mt-auto flex items-end justify-between gap-3 border-t pt-3">
          <div>
            <p className="text-xs text-muted-foreground">Preço</p>
            <p className="font-heading text-xl font-semibold tabular-nums">
              {formatarMoeda(imovel.preco)}
            </p>
          </div>
          <div className="text-right text-xs">
            {imovel.desconto > 0 && (
              <p className="text-sm font-semibold text-success">
                −{formatarPercentual(imovel.desconto, 1)}
              </p>
            )}
            <p
              className={cn(
                "font-medium",
                TEXTO_TOM[tomDoRisco(imovel.juridico.risco_juridico)],
              )}
            >
              Risco {imovel.juridico.risco_juridico.toLowerCase()}
            </p>
          </div>
        </div>
      </div>

      <motion.button
        type="button"
        whileTap={{ scale: 0.85 }}
        onClick={() => onToggleFavorito(imovel)}
        aria-pressed={favoritado}
        aria-label={
          favoritado ? `Remover ${local} dos favoritos` : `Favoritar ${local}`
        }
        className="absolute right-3 top-3 z-10 flex size-9 items-center justify-center rounded-full bg-background/90 shadow-soft outline-none backdrop-blur transition-colors hover:bg-background focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <Heart
          aria-hidden="true"
          className={cn(
            "size-4 transition-colors",
            favoritado ? "fill-danger text-danger" : "text-muted-foreground",
          )}
        />
      </motion.button>
    </motion.article>
  );
}
