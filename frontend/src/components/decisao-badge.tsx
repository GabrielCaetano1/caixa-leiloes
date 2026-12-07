import { CLASSE_TOM, DECISAO } from "@/lib/imovel-ui";
import type { ImovelEnriquecido } from "@/lib/types";
import { cn } from "@/lib/utils";

interface DecisaoBadgeProps {
  decisao: ImovelEnriquecido["decisao"];
  className?: string;
  tamanho?: "sm" | "md";
}

export function DecisaoBadge({
  decisao,
  className,
  tamanho = "sm",
}: DecisaoBadgeProps) {
  const { label, tom, Icon } = DECISAO[decisao];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-semibold",
        tamanho === "sm" ? "px-2.5 py-1 text-xs" : "px-3.5 py-1.5 text-sm",
        CLASSE_TOM[tom],
        className,
      )}
    >
      <Icon
        className={tamanho === "sm" ? "size-3.5" : "size-4"}
        aria-hidden="true"
      />
      {label}
    </span>
  );
}
