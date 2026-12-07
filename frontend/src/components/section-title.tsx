import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionTitleProps {
  titulo: ReactNode;
  eyebrow?: string;
  descricao?: ReactNode;
  /** Nível semântico do título (a página deve ter um único h1). */
  como?: "h1" | "h2" | "h3";
  className?: string;
}

export function SectionTitle({
  titulo,
  eyebrow,
  descricao,
  como: Tag = "h2",
  className,
}: SectionTitleProps) {
  const Titulo = Tag as ElementType;
  return (
    <div className={cn("space-y-2", className)}>
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-gold">
          {eyebrow}
        </p>
      )}
      <Titulo
        className={cn(
          "font-heading font-semibold text-foreground",
          Tag === "h1"
            ? "text-4xl sm:text-5xl"
            : Tag === "h2"
              ? "text-2xl sm:text-3xl"
              : "text-xl",
        )}
      >
        {titulo}
      </Titulo>
      {descricao && (
        <p className="max-w-prose text-sm text-muted-foreground sm:text-base">
          {descricao}
        </p>
      )}
    </div>
  );
}
