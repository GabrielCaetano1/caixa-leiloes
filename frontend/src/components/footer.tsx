import { Logo } from "@/components/logo";
import { cn } from "@/lib/utils";

export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border/60", className)}>
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-10 sm:px-6 md:flex-row md:items-start md:justify-between lg:px-8">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-md text-sm text-muted-foreground">
            Análise de due diligence para imóveis de leilão e venda direta da
            Caixa. Os valores de ITBI, cartório e débitos são estimativas.
          </p>
        </div>
        <p className="max-w-sm text-xs leading-relaxed text-muted-foreground">
          Este serviço não é assessoria jurídica e não tem vínculo com a Caixa
          Econômica Federal. Confirme sempre o edital e a matrícula atualizada
          antes de dar qualquer lance.
        </p>
      </div>
      <div className="border-t border-border/60 py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} RC Leilões
      </div>
    </footer>
  );
}
