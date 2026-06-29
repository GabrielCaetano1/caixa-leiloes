from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from app.scraper import buscar_imoveis, buscar_imoveis_com_meta
from app.services.due_diligence import gerar_relatorio
from app.services.mercado import comparativo_regiao

def _parse_modalidades(valor):
    if not valor or not str(valor).strip():
        return None
    return [p.strip() for p in str(valor).split(",") if p.strip()]

def _buscar(estado, cidade, com_meta=False, codigos_modalidade=None, incluir_detalhes=False):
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
        return {"error": str(e), "status_code": 400}
    except RuntimeError as e:
        return {"error": str(e), "status_code": 502}

class ListarImoveisView(APIView):
    def get(self, request):
        estado = request.query_params.get('estado')
        cidade = request.query_params.get('cidade')
        envelope = request.query_params.get('envelope', 'false').lower() == 'true'
        modalidades = request.query_params.get('modalidades')
        detalhes = request.query_params.get('detalhes', 'false').lower() == 'true'

        mods = _parse_modalidades(modalidades)
        pack = _buscar(
            estado,
            cidade,
            com_meta=envelope,
            codigos_modalidade=mods,
            incluir_detalhes=detalhes,
        )

        if isinstance(pack, dict) and "error" in pack:
            return Response({"detail": pack["error"]}, status=pack["status_code"])

        if envelope:
            dados = pack.get("imoveis", [])
            avisos = pack.get("avisos_caixa", [])
        else:
            dados = pack
            avisos = []

        lista_rel = [{**i, **gerar_relatorio(i)} for i in dados]

        if envelope:
            return Response({"imoveis": lista_rel, "avisos_caixa": avisos})
        return Response(lista_rel)

class ComparativoRegionalView(APIView):
    def get(self, request):
        estado = request.query_params.get('estado')
        cidade = request.query_params.get('cidade')
        modalidades = request.query_params.get('modalidades')
        detalhes = request.query_params.get('detalhes', 'false').lower() == 'true'

        mods = _parse_modalidades(modalidades)
        dados = _buscar(
            estado,
            cidade,
            codigos_modalidade=mods,
            incluir_detalhes=detalhes,
        )

        if isinstance(dados, dict) and "error" in dados:
            return Response({"detail": dados["error"]}, status=dados["status_code"])

        enriquecidos = [{**i, **gerar_relatorio(i)} for i in dados]
        return Response({
            "comparativo": comparativo_regiao(enriquecidos),
            "imoveis": enriquecidos,
        })

class OportunidadesView(APIView):
    def get(self, request):
        estado = request.query_params.get('estado')
        cidade = request.query_params.get('cidade')
        modalidades = request.query_params.get('modalidades')
        detalhes = request.query_params.get('detalhes', 'false').lower() == 'true'
        
        try:
            limite = int(request.query_params.get('limite', '5'))
        except ValueError:
            limite = 5
            
        try:
            max_itens = int(request.query_params.get('max_itens', '150'))
        except ValueError:
            max_itens = 150
            
        incluir_evitar = request.query_params.get('incluir_evitar', 'false').lower() == 'true'

        mods = _parse_modalidades(modalidades)
        dados = _buscar(
            estado,
            cidade,
            codigos_modalidade=mods,
            incluir_detalhes=detalhes,
        )

        if isinstance(dados, dict) and "error" in dados:
            return Response({"detail": dados["error"]}, status=dados["status_code"])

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

        return Response(resultado[:limite])
