import { X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo: string;
  descricao?: string;
  /** Lado de onde o painel entra. */
  lado?: "right" | "bottom";
  children: ReactNode;
  className?: string;
}

/** Painel deslizante (menu mobile, filtros). Foco preso, Esc fecha e leitor de tela anuncia o título. */
export function Sheet({
  open,
  onOpenChange,
  titulo,
  descricao,
  lado = "right",
  children,
  className,
}: SheetProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/30 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          {...(descricao ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed z-50 flex flex-col gap-4 bg-background p-6 shadow-lift outline-none",
            "data-[state=open]:animate-in data-[state=closed]:animate-out duration-300",
            lado === "right" &&
              "inset-y-0 right-0 w-[86%] max-w-sm border-l data-[state=open]:slide-in-from-right data-[state=closed]:slide-out-to-right",
            lado === "bottom" &&
              "inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-3xl border-t data-[state=open]:slide-in-from-bottom data-[state=closed]:slide-out-to-bottom",
            className,
          )}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <Dialog.Title className="font-heading text-xl font-semibold">
                {titulo}
              </Dialog.Title>
              {descricao && (
                <Dialog.Description className="text-sm text-muted-foreground">
                  {descricao}
                </Dialog.Description>
              )}
            </div>
            <Dialog.Close
              aria-label="Fechar"
              className="rounded-full p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
