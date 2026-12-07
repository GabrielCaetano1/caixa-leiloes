import { Landmark } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  mostrarNome = true,
}: {
  className?: string;
  mostrarNome?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <Landmark className="size-5" aria-hidden="true" />
      </span>
      {mostrarNome && (
        <span className="font-heading text-xl font-semibold tracking-tight text-foreground">
          RC <span className="text-gold">Leilões</span>
        </span>
      )}
    </span>
  );
}
