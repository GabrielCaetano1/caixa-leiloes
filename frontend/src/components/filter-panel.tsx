import { Check, MapPin, Search } from "lucide-react";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

export const ESTADOS_BR = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
];

export const MODALIDADES = [
  { valor: "14", label: "Leilão SFI" },
  { valor: "30", label: "Direito de Preferência" },
  { valor: "21", label: "Licitação Aberta" },
  { valor: "33", label: "Venda Online" },
  { valor: "34", label: "Venda Direta Online" },
];

interface FilterPanelProps {
  estado: string;
  cidade: string;
  modalidades: string[];
  carregando: boolean;
  onEstadoChange: (v: string) => void;
  onCidadeChange: (v: string) => void;
  onModalidadesChange: (v: string[]) => void;
  onBuscar: () => void;
}

export function FilterPanel({
  estado,
  cidade,
  modalidades,
  carregando,
  onEstadoChange,
  onCidadeChange,
  onModalidadesChange,
  onBuscar,
}: FilterPanelProps) {
  const id = useId();
  const alternar = (valor: string) =>
    onModalidadesChange(
      modalidades.includes(valor)
        ? modalidades.filter((v) => v !== valor)
        : [...modalidades, valor],
    );

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (estado) onBuscar();
      }}
    >
      <div className="space-y-1.5">
        <label htmlFor={`${id}-uf`} className="text-sm font-medium">
          Estado{" "}
          <span className="text-danger" aria-hidden="true">
            *
          </span>
        </label>
        <Select value={estado} onValueChange={onEstadoChange}>
          <SelectTrigger
            id={`${id}-uf`}
            className="h-11 w-full rounded-xl bg-card"
            aria-required="true"
          >
            <SelectValue placeholder="Selecione a UF" />
          </SelectTrigger>
          <SelectContent>
            {ESTADOS_BR.map((uf) => (
              <SelectItem key={uf} value={uf}>
                {uf}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-1.5">
        <label htmlFor={`${id}-cidade`} className="text-sm font-medium">
          Cidade{" "}
          <span className="font-normal text-muted-foreground">(opcional)</span>
        </label>
        <div className="relative">
          <Input
            id={`${id}-cidade`}
            placeholder="Ex.: São Paulo"
            className="h-11 rounded-xl bg-card pr-10"
            value={cidade}
            onChange={(e) => onCidadeChange(e.target.value)}
            autoComplete="off"
          />
          <MapPin
            className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        </div>
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-1 text-sm font-medium">
          Modalidade{" "}
          <span className="font-normal text-muted-foreground">
            (todas, se nenhuma)
          </span>
        </legend>
        {MODALIDADES.map((m) => {
          const marcado = modalidades.includes(m.valor);
          return (
            <label
              key={m.valor}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 text-sm transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring/50",
                marcado
                  ? "border-primary/50 bg-primary/5"
                  : "border-border hover:bg-muted",
              )}
            >
              <input
                type="checkbox"
                className="peer sr-only"
                checked={marcado}
                onChange={() => alternar(m.valor)}
              />
              <span
                aria-hidden="true"
                className={cn(
                  "flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                  marcado
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-card",
                )}
              >
                {marcado && <Check className="size-3.5" />}
              </span>
              {m.label}
            </label>
          );
        })}
      </fieldset>

      <div className="space-y-2">
        <Button
          type="submit"
          size="lg"
          className="h-12 w-full rounded-xl text-base"
          disabled={!estado || carregando}
        >
          <Search className="size-4" aria-hidden="true" />
          {carregando ? "Buscando…" : "Buscar imóveis"}
        </Button>
        {!estado && (
          <p className="text-center text-xs text-muted-foreground">
            Escolha um estado para começar.
          </p>
        )}
      </div>
    </form>
  );
}
