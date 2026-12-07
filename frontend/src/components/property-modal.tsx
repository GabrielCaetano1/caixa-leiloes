import { AlertTriangle, ExternalLink, Info, MapPin, X } from "lucide-react";
import { Dialog, Tabs } from "radix-ui";
import type { ReactNode } from "react";
import { DecisaoBadge } from "@/components/decisao-badge";
import { OcupacaoBadge } from "@/components/ocupacao-badge";
import { PropertyImage } from "@/components/property-image";
import { ScoreGauge } from "@/components/score-gauge";
import { Button } from "@/components/ui/button";
import {
  CLASSE_TOM,
  DECISAO,
  formatarMoeda,
  formatarMoedaExata,
  formatarPercentual,
  TEXTO_TOM,
  tomDoRisco,
} from "@/lib/imovel-ui";
import type { ImovelEnriquecido } from "@/lib/types";
import { cn } from "@/lib/utils";

const ABA =
  "rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-soft";

function Linha({
  rotulo,
  children,
  forte,
}: {
  rotulo: string;
  children: ReactNode;
  forte?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b border-border/60 py-2.5 last:border-0">
      <dt className="text-sm text-muted-foreground">{rotulo}</dt>
      <dd
        className={cn(
          "text-right text-sm tabular-nums",
          forte && "font-heading text-lg font-semibold",
        )}
      >
        {children}
      </dd>
    </div>
  );
}

function Lista({
  itens,
  icone: Icone,
  classe,
}: {
  itens: string[];
  icone: typeof Info;
  classe: string;
}) {
  return (
    <ul className="space-y-2">
      {itens.map((item) => (
        <li
          key={item}
          className="flex items-start gap-2 text-sm text-muted-foreground"
        >
          <Icone
            className={cn("mt-0.5 size-4 shrink-0", classe)}
            aria-hidden="true"
          />
          {item}
        </li>
      ))}
    </ul>
  );
}

interface PropertyModalProps {
  imovel: ImovelEnriquecido;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PropertyModal({
  imovel,
  open,
  onOpenChange,
}: PropertyModalProps) {
  const local = `${imovel.cidade}/${imovel.estado}`;
  const { financeiro: fin, juridico: jur, documentacao: doc, mercado } = imovel;
  const tomRisco = tomDoRisco(jur.risco_juridico);

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-foreground/40 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-50 flex max-h-[92dvh] flex-col overflow-hidden rounded-t-3xl border bg-background shadow-lift outline-none data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-8 data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 sm:inset-auto sm:left-1/2 sm:top-1/2 sm:max-h-[90dvh] sm:w-[min(48rem,calc(100%-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-3xl sm:data-[state=open]:zoom-in-95"
        >
          <div className="relative h-44 shrink-0 bg-muted sm:h-60">
            <PropertyImage
              src={imovel.imagem_url}
              alt=""
              iconClassName="size-12"
            />
            <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/60 to-transparent" />
            <Dialog.Close
              aria-label="Fechar"
              className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-background/90 shadow-soft outline-none backdrop-blur focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <X className="size-4" aria-hidden="true" />
            </Dialog.Close>
            <div className="absolute bottom-4 left-5 right-5 text-white">
              <Dialog.Title className="font-heading text-2xl font-semibold drop-shadow">
                {local}
              </Dialog.Title>
              <p className="mt-1 flex items-center gap-1.5 text-sm drop-shadow">
                <MapPin className="size-3.5" aria-hidden="true" />
                {imovel.modalidade}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Preço</p>
                <p className="font-heading text-3xl font-semibold tabular-nums">
                  {formatarMoeda(imovel.preco)}
                </p>
                <p className="text-sm text-muted-foreground">
                  Avaliação {formatarMoeda(imovel.avaliacao)}
                  {imovel.desconto > 0 && (
                    <span className="ml-2 font-semibold text-success">
                      −{formatarPercentual(imovel.desconto, 1)}
                    </span>
                  )}
                </p>
              </div>
              <DecisaoBadge decisao={imovel.decisao} tamanho="md" />
            </div>

            <Tabs.Root defaultValue="resumo" className="mt-6">
              <Tabs.List
                aria-label="Seções da análise"
                className="flex gap-1 overflow-x-auto rounded-xl bg-muted p-1"
              >
                <Tabs.Trigger value="resumo" className={ABA}>
                  Resumo
                </Tabs.Trigger>
                <Tabs.Trigger value="custos" className={ABA}>
                  Custos
                </Tabs.Trigger>
                <Tabs.Trigger value="juridico" className={ABA}>
                  Jurídico
                </Tabs.Trigger>
                <Tabs.Trigger value="mercado" className={ABA}>
                  Mercado
                </Tabs.Trigger>
              </Tabs.List>

              <Tabs.Content
                value="resumo"
                className="mt-5 space-y-5 outline-none"
              >
                <div className="grid items-center gap-5 sm:grid-cols-[auto_1fr]">
                  <ScoreGauge
                    score={imovel.score_final}
                    decisao={imovel.decisao}
                  />
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    <strong className="text-foreground">
                      {DECISAO[imovel.decisao].label}.
                    </strong>{" "}
                    {imovel.narrativa.texto || DECISAO[imovel.decisao].resumo}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <OcupacaoBadge ocupacao={imovel.ocupacao} />
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-medium",
                      CLASSE_TOM[tomRisco],
                    )}
                  >
                    Risco jurídico {jur.risco_juridico.toLowerCase()}
                  </span>
                  {imovel.acao_judicial && (
                    <span
                      className={cn(
                        "rounded-full px-2.5 py-1 text-xs font-medium",
                        CLASSE_TOM.danger,
                      )}
                    >
                      Ação judicial
                    </span>
                  )}
                </div>
                {imovel.titulo && (
                  <p className="rounded-xl bg-muted px-4 py-3 text-sm text-muted-foreground">
                    {imovel.titulo}
                  </p>
                )}
                <dl>
                  {imovel.numero_imovel_caixa && (
                    <Linha rotulo="Nº do imóvel (Caixa)">
                      {imovel.numero_imovel_caixa}
                    </Linha>
                  )}
                  <Linha rotulo="Condomínio">
                    {imovel.possui_condominio ? "Sim" : "Não informado"}
                  </Linha>
                  <Linha rotulo="IPTU pendente">
                    {imovel.iptu_pendente ? "Sim" : "Não"}
                  </Linha>
                </dl>
              </Tabs.Content>

              <Tabs.Content value="custos" className="mt-5 outline-none">
                <dl>
                  <Linha rotulo="Preço">{formatarMoedaExata(fin.preco)}</Linha>
                  <Linha rotulo="ITBI (estimado)">
                    {formatarMoedaExata(fin.itbi)}
                  </Linha>
                  <Linha rotulo="Cartório">
                    {formatarMoedaExata(fin.cartorio)}
                  </Linha>
                  <Linha rotulo="Certidões">
                    {formatarMoedaExata(fin.certidoes)}
                  </Linha>
                  <Linha rotulo="Débitos estimados">
                    {formatarMoedaExata(fin.debitos_estimados)}
                  </Linha>
                  <Linha rotulo="Custo total estimado" forte>
                    {formatarMoedaExata(fin.custo_total)}
                  </Linha>
                </dl>
                {fin.observacoes_financeiras.length > 0 && (
                  <div className="mt-4">
                    <Lista
                      itens={fin.observacoes_financeiras}
                      icone={Info}
                      classe="text-primary"
                    />
                  </div>
                )}
              </Tabs.Content>

              <Tabs.Content
                value="juridico"
                className="mt-5 space-y-5 outline-none"
              >
                <dl>
                  <Linha rotulo="Risco jurídico">
                    <span className={cn("font-semibold", TEXTO_TOM[tomRisco])}>
                      {jur.risco_juridico}
                    </span>
                  </Linha>
                  <Linha rotulo="Impacto no score">
                    {jur.penalidade_juridica} pts
                  </Linha>
                  <Linha rotulo="Averbação">{doc.status_averbacao}</Linha>
                  <Linha rotulo="Alerta de matrícula">
                    <span
                      className={
                        doc.alerta_matricula ? "text-danger" : "text-success"
                      }
                    >
                      {doc.alerta_matricula ? "Sim" : "Não"}
                    </span>
                  </Linha>
                </dl>
                {jur.riscos.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">
                      Riscos identificados
                    </h3>
                    <Lista
                      itens={jur.riscos}
                      icone={AlertTriangle}
                      classe="text-danger"
                    />
                  </div>
                )}
                {doc.resumo && (
                  <p className="text-sm text-muted-foreground">{doc.resumo}</p>
                )}
                {doc.checklist_cartorio.length > 0 && (
                  <div>
                    <h3 className="mb-2 text-sm font-semibold">
                      Checklist de cartório
                    </h3>
                    <Lista
                      itens={doc.checklist_cartorio}
                      icone={Info}
                      classe="text-primary"
                    />
                  </div>
                )}
              </Tabs.Content>

              <Tabs.Content
                value="mercado"
                className="mt-5 space-y-4 outline-none"
              >
                <dl>
                  <Linha rotulo="Preço sobre a avaliação">
                    {mercado.preco_sobre_avaliacao !== null
                      ? formatarPercentual(
                          mercado.preco_sobre_avaliacao * 100,
                          1,
                        )
                      : "—"}
                  </Linha>
                  <Linha rotulo="Referência">
                    {mercado.referencia_institucional.tipo}
                  </Linha>
                  <Linha rotulo="Valor de referência">
                    {formatarMoeda(mercado.referencia_institucional.valor)}
                  </Linha>
                </dl>
                <p className="text-sm text-muted-foreground">
                  {mercado.referencia_institucional.interpretacao}
                </p>
              </Tabs.Content>
            </Tabs.Root>
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t bg-card px-5 py-3 sm:px-6">
            <p className="hidden text-xs text-muted-foreground sm:block">
              Valores estimados. Confirme no edital da Caixa.
            </p>
            <Button asChild className="ml-auto h-10 gap-2 rounded-xl">
              <a href={imovel.link} target="_blank" rel="noopener noreferrer">
                Ver no site da Caixa
                <ExternalLink className="size-4" aria-hidden="true" />
                <span className="sr-only">(abre em nova aba)</span>
              </a>
            </Button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
