export interface CustoFinanceiro {
  preco: number;
  avaliacao: number;
  valor_base: number;
  aliquota_itbi_estimada: number;
  itbi: number;
  cartorio: number;
  certidoes: number;
  debitos_estimados: number;
  custo_total: number;
  observacoes_financeiras: string[];
}

export interface AnaliseJuridica {
  ocupacao: string;
  risco_juridico: string;
  penalidade_juridica: number;
  riscos: string[];
}

export interface Documentacao {
  status_averbacao: string;
  alerta_matricula: boolean;
  resumo: string;
  checklist_cartorio: string[];
}

export interface ReferenciaInstitucional {
  tipo: string;
  valor: number;
  interpretacao: string;
  desconto_vs_avaliacao_caixa_pct: number;
}

export interface AnaliseMercado {
  referencia_institucional: ReferenciaInstitucional;
  preco_sobre_avaliacao: number | null;
  preco: number;
}

export interface Narrativa {
  texto: string;
  fonte: string;
  modelo: string | null;
  erro: string | null;
}

export interface ImovelBase {
  titulo: string;
  numero_imovel_caixa: string | null;
  imagem_url: string | null;
  estado: string;
  cidade: string;
  cidade_codigo_caixa: string | null;
  modalidade: string;
  codigo_modalidade_caixa: string;
  preco: number;
  avaliacao: number;
  ocupacao: string;
  link: string;
  possui_condominio: boolean;
  iptu_pendente: boolean;
  sem_matricula_atualizada: boolean;
  acao_judicial: boolean;
  nao_averbado: boolean;
  ocupacao_detalhe: string | null;
  edital: string | null;
  nao_averbado_detalhe: boolean | null;
  indicio_averbacao_positiva: boolean | null;
}

export interface RelatorioDueDiligence {
  desconto: number;
  score_financeiro: number;
  score_final: number;
  decisao: "COMPRAR" | "ANALISAR" | "EVITAR";
  financeiro: CustoFinanceiro;
  juridico: AnaliseJuridica;
  documentacao: Documentacao;
  mercado: AnaliseMercado;
  narrativa: Narrativa;
}

export type ImovelEnriquecido = ImovelBase & RelatorioDueDiligence;

export interface RespostaEnvelopeImoveis {
  imoveis: ImovelEnriquecido[];
  avisos_caixa: string[];
}

export interface ResumoRegiao {
  quantidade: number;
  preco_mediano: number;
  avaliacao_mediana: number | null;
  desconto_mediano_pct: number | null;
  score_final_mediano: number | null;
  melhor_oportunidade_link: string | null;
  melhor_oportunidade_score: number | null;
}

export interface RespostaComparativoRegional {
  comparativo: Record<string, ResumoRegiao>;
  imoveis: ImovelEnriquecido[];
}

export interface UserResponse {
  id: number;
  nome: string;
  email: string;
  role: "user" | "admin";
  ativo: boolean;
  criado_em: string;
}

export interface UserUpdate {
  nome?: string;
  email?: string;
  senha?: string;
}

export interface AdminUpdate extends UserUpdate {
  role?: "user" | "admin";
  ativo?: boolean;
}

export interface MensagemResponse {
  mensagem: string;
}

export interface FiltrosBusca {
  estado?: string;
  cidade?: string;
  modalidades?: string;
}
