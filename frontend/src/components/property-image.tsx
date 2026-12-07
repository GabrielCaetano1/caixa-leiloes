import { Building } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PropertyImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  iconClassName?: string;
}

/**
 * Foto do imóvel com fallback para um ícone. As fotos vêm direto do site da Caixa (o navegador as baixa;
 * antes o servidor do Next as proxiava), então qualquer falha de carregamento cai no placeholder.
 */
export function PropertyImage({
  src,
  alt,
  className,
  iconClassName,
}: PropertyImageProps) {
  const [falhou, setFalhou] = useState(false);

  if (!src || falhou) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted">
        <Building
          className={cn("size-8 text-muted-foreground/40", iconClassName)}
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFalhou(true)}
      className={cn("absolute inset-0 h-full w-full object-cover", className)}
    />
  );
}
