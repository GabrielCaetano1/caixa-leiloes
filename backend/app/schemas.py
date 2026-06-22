from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any, Union

# --- Schemas de Sub-objetos do Relatório ---

class CustoFinanceiroSchema(BaseModel):
    preco: float = Field(..., description="Preço de venda do imóvel.")
    avaliacao: float = Field(..., description="Preço de avaliação pela Caixa.")
    valor_base: float = Field(..., description="Valor base usado para impostos e emolumentos (maior entre preço e avaliação).")
    aliquota_itbi_estimada: float = Field(..., description="Alíquota estimada do ITBI para a cidade.")
    itbi: float = Field(..., description="Valor estimado do ITBI.")
    cartorio: float = Field(..., description="Custos cartorários estimados.")
    certidoes: float = Field(..., description="Custo estimado com certidões.")
    debitos_estimados: float = Field(..., description="Estimativa de débitos de IPTU e Condomínio.")
    custo_total: float = Field(..., description="Custo total estimado para aquisição do imóvel.")
    observacoes_financeiras: List[str] = Field(default_factory=list, description="Lista de observações/avisos sobre custos do imóvel.")

class AnaliseJuridicaSchema(BaseModel):
    ocupacao: str = Field(..., description="Status de ocupação do imóvel (ex.: OCUPADO, DESOCUPADO).")
    risco_juridico: str = Field(..., description="Classificação do risco jurídico (BAIXO, MÉDIO, ALTO).")
    penalidade_juridica: float = Field(..., description="Pontuação de penalidade jurídica acumulada.")
    riscos: List[str] = Field(default_factory=list, description="Lista detalhada dos riscos jurídicos identificados.")

class DocumentacaoSchema(BaseModel):
    status_averbacao: str = Field(..., description="Status da averbação (ex. NAO_AVERBADO_MENCIONADO).")
    alerta_matricula: bool = Field(..., description="Indica se há pendência de matrícula atualizada.")
    resumo: str = Field(..., description="Resumo explicativo sobre a situação de averbação.")
    checklist_cartorio: List[str] = Field(default_factory=list, description="Passos sugeridos para verificação física no cartório.")

class ReferenciaInstitucionalSchema(BaseModel):
    tipo: str
    valor: float
    interpretacao: str
    desconto_vs_avaliacao_caixa_pct: float

class AnaliseMercadoSchema(BaseModel):
    referencia_institucional: ReferenciaInstitucionalSchema
    preco_sobre_avaliacao: Optional[float] = Field(None, description="Razão entre o preço de venda e a avaliação da Caixa.")
    preco: float

class NarrativaSchema(BaseModel):
    texto: str = Field(..., description="Relatório descritivo sobre o imóvel.")
    fonte: str = Field(..., description="Origem do texto (ex.: template ou openai).")
    modelo: Optional[str] = Field(None, description="Modelo de IA usado (ex. gpt-4o-mini).")
    erro: Optional[str] = Field(None, description="Descrição do erro, se aplicável.")

# --- Schemas Principais de Imóveis ---

class ImovelBaseSchema(BaseModel):
    titulo: str = Field(..., description="Texto descritivo do imóvel retornado pela Caixa.")
    numero_imovel_caixa: Optional[str] = Field(None, description="Número identificador do imóvel na Caixa.")
    imagem_url: Optional[str] = Field(None, description="URL da imagem do imóvel no site da Caixa.")
    estado: str = Field(..., description="Unidade Federativa (ex. SP).")
    cidade: str = Field(..., description="Nome da cidade.")
    cidade_codigo_caixa: Optional[str] = Field(None, description="Código da cidade no sistema da Caixa.")
    modalidade: str = Field(..., description="Modalidade de venda (ex. Venda Direta Online).")
    codigo_modalidade_caixa: str = Field(..., description="Código da modalidade na Caixa.")
    preco: float = Field(..., description="Preço de venda.")
    avaliacao: float = Field(..., description="Valor de avaliação.")
    ocupacao: str = Field(..., description="Status de ocupação preliminar.")
    link: str = Field(..., description="Link de detalhes do imóvel.")
    possui_condominio: bool = Field(..., description="Indica se há condomínio mencionado.")
    iptu_pendente: bool = Field(..., description="Indica se há IPTU pendente mencionado.")
    sem_matricula_atualizada: bool = Field(..., description="Indica falta de matrícula atualizada.")
    acao_judicial: bool = Field(..., description="Indica ação judicial em andamento relacionada.")
    nao_averbado: bool = Field(..., description="Indica se o imóvel não está averbado.")
    # Detalhes opcionais vindos da página interna
    ocupacao_detalhe: Optional[str] = None
    edital: Optional[str] = None
    nao_averbado_detalhe: Optional[bool] = None
    indicio_averbacao_positiva: Optional[bool] = None

class RelatorioDueDiligenceSchema(BaseModel):
    desconto: float = Field(..., description="Percentual de desconto em relação à avaliação da Caixa.")
    score_financeiro: float = Field(..., description="Pontuação financeira do imóvel.")
    score_final: float = Field(..., description="Score final calculado para decisão.")
    decisao: str = Field(..., description="Decisão sugerida: COMPRAR, ANALISAR ou EVITAR.")
    financeiro: CustoFinanceiroSchema
    juridico: AnaliseJuridicaSchema
    documentacao: DocumentacaoSchema
    mercado: AnaliseMercadoSchema
    narrativa: NarrativaSchema

class ImovelEnriquecidoSchema(ImovelBaseSchema, RelatorioDueDiligenceSchema):
    pass

# --- Schemas de Resposta da API ---

class RespostaEnvelopeImoveis(BaseModel):
    imoveis: List[ImovelEnriquecidoSchema] = Field(..., description="Lista de imóveis analisados.")
    avisos_caixa: List[str] = Field(..., description="Lista de avisos e erros textuais retornados pelo scraper da Caixa.")

class ResumoRegiaoSchema(BaseModel):
    quantidade: int = Field(..., description="Quantidade total de imóveis analisados na região.")
    preco_mediano: float = Field(..., description="Preço mediano dos imóveis.")
    avaliacao_mediana: Optional[float] = Field(None, description="Avaliação mediana da Caixa.")
    desconto_mediano_pct: Optional[float] = Field(None, description="Desconto mediano percentual.")
    score_final_mediano: Optional[float] = Field(None, description="Score final mediano.")
    melhor_oportunidade_link: Optional[str] = Field(None, description="Link do melhor imóvel na região.")
    melhor_oportunidade_score: Optional[float] = Field(None, description="Score do melhor imóvel na região.")

class RespostaComparativoRegional(BaseModel):
    comparativo: Dict[str, ResumoRegiaoSchema] = Field(..., description="Métricas agrupadas por região (Estado|Cidade).")
    imoveis: List[ImovelEnriquecidoSchema] = Field(..., description="Lista completa de imóveis analisados e enriquecidos.")
