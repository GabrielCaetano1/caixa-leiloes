import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface StatProps {
  rotulo: string;
  valor: ReactNode;
  detalhe?: ReactNode;
  className?: string;
}

/** Par rótulo/valor para números grandes. `tabular-nums` evita "pulos" enquanto o valor anima. */
export function Stat({ rotulo, valor, detalhe, className }: StatProps) {
  return (
    <div className={cn("space-y-1", className)}>
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {rotulo}
      </p>
      <p className="font-heading text-3xl font-semibold tabular-nums text-foreground">
        {valor}
      </p>
      {detalhe && <p className="text-xs text-muted-foreground">{detalhe}</p>}
    </div>
  );
}
