"use client";

import { MapPin, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ESTADOS_BR = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO", "MA",
  "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI", "RJ", "RN",
  "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

const MODALIDADES = [
  { valor: "", label: "Todas" },
  { valor: "14", label: "Leilão SFI" },
  { valor: "30", label: "Direito de Preferência" },
  { valor: "21", label: "Licitação Aberta" },
  { valor: "33", label: "Venda Online" },
  { valor: "34", label: "Venda Direta Online" },
];

interface FilterSidebarProps {
  estado: string;
  cidade: string;
  modalidade: string;
  carregando: boolean;
  onEstadoChange: (value: string) => void;
  onCidadeChange: (value: string) => void;
  onModalidadeChange: (value: string) => void;
  onBuscar: () => void;
}

function FilterSidebar({
  estado,
  cidade,
  modalidade,
  carregando,
  onEstadoChange,
  onCidadeChange,
  onModalidadeChange,
  onBuscar,
}: FilterSidebarProps) {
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
              <SelectTrigger className="border-0 border-b border-input rounded-none bg-transparent px-0 shadow-none focus:ring-0">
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
                className="border-0 border-b border-input rounded-none bg-transparent px-0 font-body text-base focus-visible:border-b-2 focus-visible:border-primary focus-visible:ring-0"
                value={cidade}
                onChange={(e) => onCidadeChange(e.target.value)}
              />
              <MapPin className="pointer-events-none absolute right-0 top-1/2 size-4 -translate-y-1/2 text-on-surface-variant" />
            </div>
          </div>
          <div>
            <label className="font-sans mb-1.5 block text-xs font-semibold uppercase tracking-wider text-outline">
              Modalidade
            </label>
            <Select value={modalidade} onValueChange={onModalidadeChange}>
              <SelectTrigger className="border-0 border-b border-input rounded-none bg-transparent px-0 shadow-none focus:ring-0">
                <SelectValue placeholder="Todas" />
              </SelectTrigger>
              <SelectContent>
                {MODALIDADES.map((m) => (
                  <SelectItem key={m.valor} value={m.valor}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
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
