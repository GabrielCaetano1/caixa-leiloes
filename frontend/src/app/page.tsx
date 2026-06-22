"use client";

import {
  AlertTriangle,
  Building,
  ExternalLink,
  FileText,
  MapPin,
  Search,
  Shield,
} from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { formatarMoeda, listarImoveis } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ImovelEnriquecido } from "@/lib/types";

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
  { valor: "", label: "Todas" },
  { valor: "14", label: "Leilão SFI" },
  { valor: "30", label: "Direito de Preferência" },
  { valor: "21", label: "Licitação Aberta" },
  { valor: "33", label: "Venda Online" },
  { valor: "34", label: "Venda Direta Online" },
];

function decisaoVariant(decisao: string) {
  if (decisao === "COMPRAR") return "default";
  if (decisao === "ANALISAR") return "secondary";
  return "destructive";
}

function ocupacaoBadge(ocupacao: string) {
  if (ocupacao === "DESOCUPADO")
    return { label: "Desocupado", variant: "default" as const };
  if (ocupacao === "OCUPADO")
    return { label: "Ocupado", variant: "destructive" as const };
  if (ocupacao === "PROVAVELMENTE_OCUPADO")
    return { label: "Prov. Ocupado", variant: "outline" as const };
  return { label: ocupacao, variant: "outline" as const };
}

export default function Home() {
  const { isAuthenticated, isLoading: authLoading, logout, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.push("/login");
    }
  }, [isAuthenticated, authLoading, router]);

  const [estado, setEstado] = useState("");
  const [cidade, setCidade] = useState("");
  const [modalidade, setModalidade] = useState("");
  const [imoveis, setImoveis] = useState<ImovelEnriquecido[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [buscou, setBuscou] = useState(false);

  const buscar = useCallback(async () => {
    setCarregando(true);
    setErro(null);
    setBuscou(true);

    try {
      const resultado = await listarImoveis(
        {
          estado: estado || undefined,
          cidade: cidade || undefined,
          modalidades: modalidade || undefined,
        },
        false,
        false,
      );
      setImoveis(resultado as ImovelEnriquecido[]);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao buscar imóveis");
      setImoveis([]);
    } finally {
      setCarregando(false);
    }
  }, [estado, cidade, modalidade]);

  if (authLoading) return null;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-dvh bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4">
          <div className="flex items-center gap-3">
            <Building className="size-6 text-primary" />
            <div>
              <h1 className="text-xl font-bold tracking-tight">
                Caixa Leilões
              </h1>
              <p className="text-xs text-muted-foreground">
                Due Diligence de Imóveis
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user?.nome}</span>
            <Button variant="outline" size="sm" onClick={logout}>
              Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-6 py-6">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="size-4" />
              Buscar Imóveis
            </CardTitle>
            <CardDescription>
              Consulte imóveis disponíveis no site da Caixa e obtenha análise
              automática de due diligence.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filtro-estado"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Estado
                </label>
                <Select value={estado} onValueChange={setEstado}>
                  <SelectTrigger id="filtro-estado" className="w-28">
                    <SelectValue placeholder="UF" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value=" ">Todas</SelectItem>
                    {ESTADOS_BR.map((uf) => (
                      <SelectItem key={uf} value={uf}>
                        {uf}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filtro-cidade"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Cidade
                </label>
                <Input
                  id="filtro-cidade"
                  placeholder="Ex: São Paulo"
                  className="w-48"
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="filtro-modalidade"
                  className="text-xs font-medium text-muted-foreground"
                >
                  Modalidade
                </label>
                <Select value={modalidade} onValueChange={setModalidade}>
                  <SelectTrigger id="filtro-modalidade" className="w-44">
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

              <Button onClick={buscar} disabled={carregando} className="h-9">
                {carregando ? "Buscando..." : "Buscar"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {erro && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            <AlertTriangle className="size-4 shrink-0" />
            {erro}
          </div>
        )}

        {carregando && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {["s0", "s1", "s2", "s3", "s4", "s5", "s6", "s7"].map((key) => (
              <Card key={key} size="sm">
                <CardHeader>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </CardHeader>
                <CardContent className="space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-8 w-full" />
                </CardContent>
                <CardFooter>
                  <Skeleton className="h-6 w-20" />
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {!carregando && buscou && imoveis.length === 0 && !erro && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="mb-4 size-12 text-muted-foreground/40" />
            <h3 className="text-lg font-semibold">Nenhum imóvel encontrado</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Tente alterar os filtros de busca ou verifique se a cidade
              informada está correta.
            </p>
          </div>
        )}

        {!carregando && !buscou && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Building className="mb-4 size-12 text-muted-foreground/40" />
            <h3 className="text-lg font-semibold">
              Bem-vindo ao Caixa Leilões
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Selecione um estado e clique em "Buscar" para começar a análise de
              imóveis.
            </p>
          </div>
        )}

        {!carregando && imoveis.length > 0 && (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {imoveis.length} imóvel{imoveis.length !== 1 ? "is" : ""}{" "}
                encontrado{imoveis.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {imoveis.map((imovel, index) => (
                <Card
                  key={`${imovel.numero_imovel_caixa}-${index}`}
                  size="sm"
                  className="flex flex-col"
                >
                  {imovel.imagem_url ? (
                    <div className="relative aspect-[4/3] w-full overflow-hidden">
                      <Image
                        src={imovel.imagem_url}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] w-full items-center justify-center bg-muted">
                      <Building className="size-8 text-muted-foreground/40" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <Badge variant="outline" className="shrink-0 text-[10px]">
                        <MapPin className="mr-0.5 size-2.5" />
                        {imovel.cidade}/{imovel.estado}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className="shrink-0 text-[10px]"
                      >
                        {imovel.modalidade}
                      </Badge>
                    </div>
                    <CardTitle className="mt-1 line-clamp-2 text-xs leading-snug font-normal text-muted-foreground">
                      {imovel.titulo.length > 120
                        ? `${imovel.titulo.slice(0, 120)}...`
                        : imovel.titulo}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="flex-1 space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-muted-foreground">
                          Preço
                        </span>
                        <span className="text-lg font-bold tracking-tight">
                          {formatarMoeda(imovel.preco)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-muted-foreground">
                          Avaliação
                        </span>
                        <span className="text-sm">
                          {formatarMoeda(imovel.avaliacao)}
                        </span>
                      </div>
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-muted-foreground">
                          Desconto
                        </span>
                        <span
                          className={`text-sm font-semibold ${imovel.desconto > 0 ? "text-emerald-600" : "text-muted-foreground"}`}
                        >
                          {imovel.desconto > 0 ? "-" : ""}
                          {Math.abs(imovel.desconto).toFixed(1)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Badge variant={decisaoVariant(imovel.decisao)}>
                        {imovel.decisao}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Score: {imovel.score_final}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      <Badge
                        variant={ocupacaoBadge(imovel.ocupacao).variant}
                        className="text-[10px]"
                      >
                        {ocupacaoBadge(imovel.ocupacao).label}
                      </Badge>
                      {imovel.possui_condominio && (
                        <Badge variant="outline" className="text-[10px]">
                          Condomínio
                        </Badge>
                      )}
                      {imovel.acao_judicial && (
                        <Badge variant="destructive" className="text-[10px]">
                          Ação Judicial
                        </Badge>
                      )}
                    </div>
                  </CardContent>

                  <CardFooter className="border-t pt-3">
                    <div className="flex w-full items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Shield className="size-3" />
                        {imovel.juridico.risco_juridico}
                      </div>
                      <a
                        href={imovel.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                      >
                        <FileText className="size-3" />
                        Detalhes
                        <ExternalLink className="size-2.5" />
                      </a>
                    </div>
                  </CardFooter>
                </Card>
              ))}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
