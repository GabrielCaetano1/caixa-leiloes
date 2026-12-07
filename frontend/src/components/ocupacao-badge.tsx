import { CLASSE_TOM, infoOcupacao } from "@/lib/imovel-ui";
import { cn } from "@/lib/utils";

export function OcupacaoBadge({
  ocupacao,
  className,
}: {
  ocupacao: string;
  className?: string;
}) {
  const { label, tom } = infoOcupacao(ocupacao);
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        CLASSE_TOM[tom],
        className,
      )}
    >
      {label}
    </span>
  );
}
