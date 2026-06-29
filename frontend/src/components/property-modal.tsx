"use client";

import {
  AlertTriangle,
  Building,
  CheckCircle2,
  ExternalLink,
  FileText,
  Info,
  MapPin,
  Shield,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatarMoeda } from "@/lib/api";
import type { ImovelEnriquecido } from "@/lib/types";

function decisaoVariant(decisao: string) {
  if (decisao === "COMPRAR") return "default" as const;
  if (decisao === "ANALISAR") return "secondary" as const;
  return "destructive" as const;
}

function ocupacaoLabel(ocupacao: string) {
  if (ocupacao === "DESOCUPADO") return "Desocupado";
  if (ocupacao === "OCUPADO") return "Ocupado";
  if (ocupacao === "PROVAVELMENTE_OCUPADO") return "Prov. Ocupado";
  return ocupacao;
}

function riscoColor(risco: string) {
  if (risco === "BAIXO") return "text-emerald-600";
  if (risco === "ALTO") return "text-destructive";
  return "text-muted-foreground";
}

interface PropertyModalProps {
  imovel: ImovelEnriquecido;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function PropertyModal({ imovel, open, onOpenChange }: PropertyModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl p-0 gap-0">
        <div className="relative h-56 sm:h-72 overflow-hidden">
          {imovel.imagem_url ? (
            <Image
              src={imovel.imagem_url}
              alt=""
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 768px"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted">
              <Building className="size-12 text-muted-foreground/40" />
            </div>
          )}
          <div className="absolute bottom-4 left-4 flex items-center gap-2 text-sm text-white drop-shadow-sm">
            <MapPin className="size-4" />
            {imovel.cidade}/{imovel.estado}
          </div>
          <div className="absolute top-4 left-4 flex flex-wrap gap-2">
            <span className="rounded-sm bg-primary/80 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-widest text-primary-foreground shadow-sm">
              {imovel.decisao}
            </span>
            <span className="rounded-sm bg-primary/80 px-2.5 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-widest text-primary-foreground/80 shadow-sm">
              {imovel.modalidade}
            </span>
          </div>
        </div>

        <div className="space-y-6 p-6 pt-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                {imovel.desconto > 0 ? "Preço" : "Lance Inicial"}
              </span>
              <p className="font-heading text-3xl font-bold text-primary">
                {formatarMoeda(imovel.preco)}
              </p>
            </div>
            <div className="text-right">
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                Avaliação
              </span>
              <p className="font-heading text-xl font-semibold text-on-surface">
                {formatarMoeda(imovel.avaliacao)}
              </p>
            </div>
          </div>

          {imovel.desconto > 0 && (
            <div className="flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-sm text-emerald-700">
              <CheckCircle2 className="size-4 shrink-0" />
              Desconto de <strong>{imovel.desconto.toFixed(1)}%</strong> sobre o
              valor de avaliação
            </div>
          )}

          <div className="rounded-lg bg-muted px-4 py-3">
            <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
              Resumo
            </span>
            <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
              {imovel.titulo}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
            <div>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                Ocupação
              </span>
              <p className="mt-0.5 font-body">
                {ocupacaoLabel(imovel.ocupacao)}
                {imovel.ocupacao_detalhe && (
                  <span className="text-muted-foreground">
                    {" "}
                    — {imovel.ocupacao_detalhe}
                  </span>
                )}
              </p>
            </div>
            <div>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                Score Final
              </span>
              <p className="mt-0.5 font-body font-semibold">
                {imovel.score_final}
              </p>
            </div>
            <div>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                Condomínio
              </span>
              <p className="mt-0.5 font-body">
                {imovel.possui_condominio ? "Sim" : "Não informado"}
              </p>
            </div>
            <div>
              <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                IPTU Pendente
              </span>
              <p className="mt-0.5 font-body">
                {imovel.iptu_pendente ? "Sim" : "Não"}
              </p>
            </div>
            {imovel.numero_imovel_caixa && (
              <div className="col-span-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Nº Imóvel Caixa
                </span>
                <p className="mt-0.5 font-body font-mono text-sm">
                  {imovel.numero_imovel_caixa}
                </p>
              </div>
            )}
          </div>

          <div className="border-t border-outline-variant/30 pt-4">
            <h3 className="font-heading text-base font-semibold mb-3">
              Análise Financeira
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm sm:grid-cols-3">
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Preço
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.preco)}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Avaliação
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.avaliacao)}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  ITBI
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.itbi)}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Cartório
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.cartorio)}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Certidões
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.certidoes)}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Débitos Estimados
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.financeiro.debitos_estimados)}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-3 border-t border-outline-variant/20 pt-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Custo Total Estimado
                </span>
                <p className="mt-0.5 font-heading text-lg font-bold text-primary">
                  {formatarMoeda(imovel.financeiro.custo_total)}
                </p>
              </div>
            </div>
          </div>

          <div className="border-t border-outline-variant/30 pt-4">
            <h3 className="font-heading text-base font-semibold mb-3">
              Análise Jurídica
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Risco Jurídico
                </span>
                <p
                  className={`mt-0.5 font-semibold ${riscoColor(imovel.juridico.risco_juridico)}`}
                >
                  {imovel.juridico.risco_juridico}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Penalidade
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.juridico.penalidade_juridica)}
                </p>
              </div>
              <div className="col-span-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Ocupação
                </span>
                <p className="mt-0.5">
                  {ocupacaoLabel(imovel.juridico.ocupacao)}
                </p>
              </div>
              {imovel.juridico.riscos.length > 0 && (
                <div className="col-span-2">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                    Riscos Identificados
                  </span>
                  <ul className="mt-1 space-y-1">
                    {imovel.juridico.riscos.map((risco, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-destructive" />
                        {risco}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {imovel.acao_judicial && (
                <div className="col-span-2 flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  <XCircle className="size-4 shrink-0" />
                  Este imóvel possui ação judicial
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-outline-variant/30 pt-4">
            <h3 className="font-heading text-base font-semibold mb-3">
              Documentação
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Averbação
                </span>
                <p className="mt-0.5">{imovel.documentacao.status_averbacao}</p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Alerta Matrícula
                </span>
                <p className="mt-0.5">
                  {imovel.documentacao.alerta_matricula ? (
                    <span className="text-destructive">Sim</span>
                  ) : (
                    <span className="text-emerald-600">Não</span>
                  )}
                </p>
              </div>
              <div className="col-span-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Resumo
                </span>
                <p className="mt-0.5 text-muted-foreground">
                  {imovel.documentacao.resumo}
                </p>
              </div>
              {imovel.documentacao.checklist_cartorio.length > 0 && (
                <div className="col-span-2">
                  <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                    Checklist Cartório
                  </span>
                  <ul className="mt-1 space-y-1">
                    {imovel.documentacao.checklist_cartorio.map((item, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2 text-sm text-muted-foreground"
                      >
                        <Info className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {imovel.sem_matricula_atualizada && (
                <div className="col-span-2 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
                  <AlertTriangle className="size-4 shrink-0" />
                  Sem matrícula atualizada
                </div>
              )}
            </div>
          </div>

          <div className="border-t border-outline-variant/30 pt-4">
            <h3 className="font-heading text-base font-semibold mb-3">
              Análise de Mercado
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 text-sm">
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Preço / Avaliação
                </span>
                <p className="mt-0.5">
                  {imovel.mercado.preco_sobre_avaliacao !== null
                    ? `${(imovel.mercado.preco_sobre_avaliacao * 100).toFixed(1)}%`
                    : "—"}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Preço Referência
                </span>
                <p className="mt-0.5">{formatarMoeda(imovel.mercado.preco)}</p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Ref. Institucional
                </span>
                <p className="mt-0.5">
                  {imovel.mercado.referencia_institucional.tipo}
                </p>
              </div>
              <div>
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Valor Ref.
                </span>
                <p className="mt-0.5">
                  {formatarMoeda(imovel.mercado.referencia_institucional.valor)}
                </p>
              </div>
              <div className="col-span-2">
                <span className="font-sans text-[10px] font-semibold uppercase tracking-wider text-outline">
                  Interpretação
                </span>
                <p className="mt-0.5 text-muted-foreground">
                  {imovel.mercado.referencia_institucional.interpretacao}
                </p>
              </div>
            </div>
          </div>

          {imovel.narrativa.texto && (
            <div className="border-t border-outline-variant/30 pt-4">
              <h3 className="font-heading text-base font-semibold mb-3">
                Parecer Técnico
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {imovel.narrativa.texto}
              </p>
              {imovel.narrativa.erro && (
                <p className="mt-2 text-xs text-destructive">
                  Erro: {imovel.narrativa.erro}
                </p>
              )}
            </div>
          )}

          <div className="flex items-center justify-between border-t border-outline-variant/30 pt-4">
            <div className="flex items-center gap-2 text-sm">
              <Shield className="size-4 text-muted-foreground" />
              <span className="font-sans text-xs font-semibold uppercase tracking-wider text-outline">
                Risco:
              </span>
              <span
                className={`font-semibold ${riscoColor(imovel.juridico.risco_juridico)}`}
              >
                {imovel.juridico.risco_juridico}
              </span>
            </div>
            <a href={imovel.link} target="_blank" rel="noopener noreferrer">
              <Button
                size="sm"
                className="font-sans text-[10px] font-semibold uppercase tracking-wider shadow-sm"
              >
                <FileText className="size-3" />
                Ver no Site da Caixa
                <ExternalLink className="size-2.5" />
              </Button>
            </a>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export { PropertyModal };
