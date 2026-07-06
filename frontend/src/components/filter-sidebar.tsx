"use client";

import { Check, MapPin, SlidersHorizontal } from "lucide-react";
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

const ESTADOS_BR = [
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

const MODALIDADES = [
  { valor: "14", label: "Leilão SFI" },
  { valor: "30", label: "Direito de Preferência" },
  { valor: "21", label: "Licitação Aberta" },
  { valor: "33", label: "Venda Online" },
  { valor: "34", label: "Venda Direta Online" },
];

interface FilterSidebarProps {
  estado: string;
  cidade: string;
  modalidades: string[];
  carregando: boolean;
  onEstadoChange: (value: string) => void;
  onCidadeChange: (value: string) => void;
  onModalidadesChange: (values: string[]) => void;
  onBuscar: () => void;
}

function FilterSidebar({
  estado,
  cidade,
  modalidades,
  carregando,
  onEstadoChange,
  onCidadeChange,
  onModalidadesChange,
  onBuscar,
}: FilterSidebarProps) {
  const todasSelecionadas = modalidades.length === 0;

  const toggleModalidade = (valor: string) => {
    if (modalidades.includes(valor)) {
      onModalidadesChange(modalidades.filter((v) => v !== valor));
    } else {
      onModalidadesChange([...modalidades, valor]);
    }
  };

  return (
    <aside className="w-full shrink-0 md:w-64">
      <div className="sticky top-24 rounded-xl border border-outline-variant/30 bg-surface-container-low p-6">
        <div className="mb-6 flex items-center gap-2">
          <SlidersHorizontal className="size-4 text-primary" />
          <h2 className="font-heading text-xl font-semibold text-on-surface">
            Filtros
          </h2>
        </div>
        <div className="space-y-6">
          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Estado
            </label>
            <Select value={estado} onValueChange={onEstadoChange}>
              <SelectTrigger className="w-full border border-input rounded-lg bg-card px-3 py-2 text-sm shadow-xs transition-colors focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none focus-visible:outline-none">
                <SelectValue placeholder="Todos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value=" ">Todos</SelectItem>
                {ESTADOS_BR.map((uf) => (
                  <SelectItem key={uf} value={uf}>
                    {uf}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Cidade
            </label>
            <div className="relative">
              <Input
                type="text"
                placeholder="Ex: São Paulo"
                className="w-full border border-input rounded-lg bg-card pl-3 pr-9 py-2 font-body text-sm transition-all focus-visible:ring-2 focus-visible:ring-primary/20 focus-visible:border-primary focus-visible:outline-none"
                value={cidade}
                onChange={(e) => onCidadeChange(e.target.value)}
              />
              <MapPin className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
            </div>
          </div>
          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Modalidade
            </label>
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onModalidadesChange([])}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm transition-colors",
                  todasSelecionadas
                    ? "bg-primary/10 text-primary font-semibold"
                    : "text-on-surface-variant hover:text-on-surface",
                )}
              >
                <div
                  className={cn(
                    "flex size-4 shrink-0 items-center justify-center rounded-[3px] border",
                    todasSelecionadas
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input",
                  )}
                >
                  {todasSelecionadas && <Check className="size-3" />}
                </div>
                Todas
              </button>
              {MODALIDADES.map((m) => {
                const selected = modalidades.includes(m.valor);
                return (
                  <button
                    key={m.valor}
                    type="button"
                    onClick={() => toggleModalidade(m.valor)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm transition-colors",
                      selected
                        ? "bg-primary/10 text-primary font-semibold"
                        : "text-on-surface-variant hover:text-on-surface",
                    )}
                  >
                    <div
                      className={cn(
                        "flex size-4 shrink-0 items-center justify-center rounded-[3px] border",
                        selected
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-input",
                      )}
                    >
                      {selected && <Check className="size-3" />}
                    </div>
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>
          <Button
            onClick={onBuscar}
            disabled={carregando}
            className="w-full font-sans text-xs font-semibold uppercase tracking-wider shadow-md"
          >
            {carregando ? "Buscando..." : "Aplicar Filtros"}
          </Button>
        </div>
      </div>
    </aside>
  );
}

export { FilterSidebar };
