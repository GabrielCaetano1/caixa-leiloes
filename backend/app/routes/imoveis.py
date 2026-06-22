from typing import List, Optional, Union
from fastapi import APIRouter, Depends, HTTPException, Query
from app.scraper import buscar_imoveis, buscar_imoveis_com_meta
from app.services.due_diligence import gerar_relatorio
from app.services.mercado import comparativo_regiao
from app.schemas import (
    ImovelEnriquecidoSchema,
    RespostaEnvelopeImoveis,
    RespostaComparativoRegional
)
from app.services.auth import get_current_user
from app.models.usuario import User

router = APIRouter(prefix="/imoveis", tags=["Imóveis"])


def _parse_modalidades(valor: Optional[str]) -> Optional[List[str]]:
    if not valor or not str(valor).strip():
        return None
    return [p.strip() for p in str(valor).split(",") if p.strip()]


def _buscar(
    estado: Optional[str],
    cidade: Optional[str],
    com_meta: bool = False,
    codigos_modalidade: Optional[List[str]] = None,
    incluir_detalhes: bool = False,
):
    try:
        if com_meta:
            return buscar_imoveis_com_meta(
                estado=estado,
                cidade=cidade,
                codigos_modalidade=codigos_modalidade,
                incluir_detalhes=incluir_detalhes,
            )
        return buscar_imoveis(
            estado=estado,
            cidade=cidade,
            codigos_modalidade=codigos_modalidade,
            incluir_detalhes=incluir_detalhes,
        )
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e)) from e
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e)) from e


@router.get(
    "/",
    response_model=Union[List[ImovelEnriquecidoSchema], RespostaEnvelopeImoveis],
    summary="Listar e analisar imóveis",
    description="Retorna a lista bruta do scraper da Caixa enriquecida com o relatório de Due Diligence."
)
async def listar_imoveis(
    usuario: User = Depends(get_current_user),
    estado: Optional[str] = Query(
        None,
        description="UF com 2 letras, ex.: CE, SP",
    ),
    cidade: Optional[str] = Query(
        None,
        description="Nome da cidade (ex.: Fortaleza) ou código numérico da Caixa.",
    ),
    envelope: bool = Query(
        False,
        description="Se true, devolve JSON envelopado contendo imoveis + avisos_caixa.",
    ),
    modalidades: Optional[str] = Query(
        None,
        description=(
            "Códigos da Caixa separados por vírgula: 14,21,30,33,34. "
            "Padrão (omitido): todas. Ex.: só direta online: 34"
        ),
    ),
    detalhes: bool = Query(
        False,
        description="Se true, acessa a página de detalhes de cada imóvel (edital/ocupação) — bem mais lento.",
    ),
):
    mods = _parse_modalidades(modalidades)
    pack = _buscar(
        estado,
        cidade,
        com_meta=envelope,
        codigos_modalidade=mods,
        incluir_detalhes=detalhes,
    )
    if envelope:
        dados = pack["imoveis"]
        avisos = pack["avisos_caixa"]
    else:
        dados = pack
        avisos = []

    lista_rel = [{**i, **gerar_relatorio(i)} for i in dados]
    
    if envelope:
        return {"imoveis": lista_rel, "avisos_caixa": avisos}
    return lista_rel


@router.get(
    "/comparativo-regional",
    response_model=RespostaComparativoRegional,
    summary="Análise regional comparativa",
    description="Retorna estatísticas comparativas entre os imóveis da mesma busca da Caixa."
)
async def analise_comparativo_regional(
    usuario: User = Depends(get_current_user),
    estado: Optional[str] = Query(None, description="UF com 2 letras, ex: SP"),
    cidade: Optional[str] = Query(None, description="Nome ou código da cidade"),
    modalidades: Optional[str] = Query(None, description="Códigos da Caixa separados por vírgula."),
    detalhes: bool = Query(False, description="Se true, inclui detalhes internos dos imóveis."),
):
    dados = _buscar(
        estado,
        cidade,
        codigos_modalidade=_parse_modalidades(modalidades),
        incluir_detalhes=detalhes,
    )
    enriquecidos = [{**i, **gerar_relatorio(i)} for i in dados]
    return {
        "comparativo": comparativo_regiao(enriquecidos),
        "imoveis": enriquecidos,
    }


@router.get(
    "/oportunidades",
    response_model=List[ImovelEnriquecidoSchema],
    summary="Melhores oportunidades",
    description="Filtra e ordena os imóveis com melhores scores de Due Diligence, removendo os classificados como 'EVITAR'."
)
async def oportunidades(
    usuario: User = Depends(get_current_user),
    estado: Optional[str] = Query(None, description="UF com 2 letras, ex: SP"),
    cidade: Optional[str] = Query(None, description="Nome ou código da cidade"),
    limite: int = Query(5, description="Número máximo de oportunidades a retornar."),
    modalidades: Optional[str] = Query(None, description="Códigos da Caixa separados por vírgula."),
    detalhes: bool = Query(False, description="Se true, inclui detalhes internos dos imóveis."),
    max_itens: int = Query(
        150,
        description=(
            "Limita quantos imóveis serão analisados nesta chamada (performance). "
            "Use 50–200 para testes rápidos; aumente se quiser."
        ),
    ),
    incluir_evitar: bool = Query(
        False,
        description=(
            "Se true, retorna o top N mesmo que a decisão seja EVITAR "
            "(útil para depurar score/heurísticas)."
        ),
    ),
):
    dados = _buscar(
        estado,
        cidade,
        codigos_modalidade=_parse_modalidades(modalidades),
        incluir_detalhes=detalhes,
    )
    if max_itens < 1:
        max_itens = 1
    if max_itens > 2000:
        max_itens = 2000
    dados = dados[:max_itens]
    
    resultado = []

    for imovel in dados:
        relatorio = gerar_relatorio(imovel)

        if incluir_evitar or relatorio["decisao"] != "EVITAR":
            resultado.append({
                **imovel,
                **relatorio
            })

    resultado.sort(key=lambda x: x.get("score_final", 0), reverse=True)

    if limite < 1:
        limite = 1
    if limite > 100:
        limite = 100

    return resultado[:limite]
