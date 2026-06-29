import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extrairEndereco(titulo: string): string {
  return titulo
    .replace(/\d+\s*m[²2tms]{1,4}/gi, "")
    .replace(/\d+\s*(quarto|dormitório|suíte|vaga|garagem)s?\b/gi, "")
    .replace(/R\$\s?[\d\s.,]+/g, "")
    .replace(
      /\b(desocupado|ocupado|provavelmente ocupado|sem visitação)\b/gi,
      "",
    )
    .replace(
      /\b(iptu pendente|condomínio|ação judicial|não averbado|sem matrícula atualizada)\b/gi,
      "",
    )
    .replace(/\s{2,}/g, " ")
    .replace(/\s*[-–—|]\s*$/, "")
    .trim();
}
