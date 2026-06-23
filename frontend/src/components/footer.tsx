import { cn } from "@/lib/utils";

interface FooterProps {
  variant?: "default" | "minimal";
  className?: string;
}

const links = [
  { label: "Termos de Uso", href: "#" },
  { label: "Privacidade", href: "#" },
  { label: "Editais", href: "#" },
  { label: "Fale Conosco", href: "#" },
];

function Footer({ variant = "default", className }: FooterProps) {
  if (variant === "minimal") {
    return (
      <footer
        className={cn(
          "relative z-10 mx-auto flex w-full max-w-7xl flex-col items-center justify-between border-t border-outline-variant/30 bg-surface-container-low/50 px-6 py-4 backdrop-blur-sm md:flex-row",
          className,
        )}
      >
        <div className="flex flex-col items-center gap-4 md:flex-row">
          <span className="font-heading text-2xl font-bold tracking-tighter text-primary">
            RC Leilões
          </span>
          <p className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            © 2024 Caixa Econômica Federal. Todos os direitos reservados.
          </p>
        </div>
        <div className="mt-4 flex items-center justify-center gap-6 md:mt-0">
          {links.slice(0, 3).map((link) => (
            <a
              key={link.label}
              href={link.href}
              className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
            >
              {link.label}
            </a>
          ))}
        </div>
      </footer>
    );
  }

  return (
    <footer
      className={cn(
        "border-t border-outline-variant/30 bg-surface-container-low",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-12 py-8 md:flex-row">
        <div>
          <span className="font-heading text-2xl font-bold tracking-tight text-primary">
            RC Leilões
          </span>
          <p className="mt-2 max-w-md font-body text-base text-on-surface-variant">
            Segurança e transparência na aquisição do seu novo patrimônio.
          </p>
        </div>
        <div className="flex flex-col items-center gap-3 md:items-end">
          <nav className="flex flex-wrap justify-center gap-6 md:justify-end">
            {links.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="font-sans text-xs font-semibold uppercase tracking-wider text-on-surface-variant hover:text-primary transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>
          <p className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
            © 2024 Caixa Econômica Federal. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
