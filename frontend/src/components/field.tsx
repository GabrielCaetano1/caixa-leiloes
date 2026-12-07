import { Eye, EyeOff } from "lucide-react";
import { type ComponentProps, useId, useState } from "react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FieldProps extends Omit<ComponentProps<"input">, "id"> {
  rotulo: string;
  ajuda?: string;
  erro?: string;
}

/** Campo com rótulo associado, texto de ajuda e erro anunciado a leitores de tela. */
export function Field({
  rotulo,
  ajuda,
  erro,
  type = "text",
  className,
  ...props
}: FieldProps) {
  const id = useId();
  const [visivel, setVisivel] = useState(false);
  const senha = type === "password";
  const descricaoId = erro || ajuda ? `${id}-desc` : undefined;

  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-foreground">
        {rotulo}
      </label>
      <div className="relative">
        <Input
          id={id}
          type={senha && visivel ? "text" : type}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descricaoId}
          className={cn(
            "h-11 rounded-xl bg-card px-3.5",
            senha && "pr-11",
            className,
          )}
          {...props}
        />
        {senha && (
          <button
            type="button"
            onClick={() => setVisivel((v) => !v)}
            aria-label={visivel ? "Ocultar senha" : "Mostrar senha"}
            aria-pressed={visivel}
            className="absolute right-1.5 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground"
          >
            {visivel ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {(erro || ajuda) && (
        <p
          id={descricaoId}
          className={cn(
            "text-xs",
            erro ? "text-danger" : "text-muted-foreground",
          )}
        >
          {erro ?? ajuda}
        </p>
      )}
    </div>
  );
}
