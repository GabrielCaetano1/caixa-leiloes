from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status, permissions
from datetime import timedelta
from django.utils import timezone
from app.scraper import buscar_imoveis, buscar_imoveis_com_meta
from app.services.due_diligence import gerar_relatorio
from app.services.mercado import comparativo_regiao
from imoveis.models import Imovel, ConsultaCache, Favorito

CACHE_DURATION_HOURS = 6

def _parse_modalidades(valor):
    if not valor or not str(valor).strip():
        return None
    return [p.strip() for p in str(valor).split(",") if p.strip()]

def _buscar(estado, cidade, com_meta=False, codigos_modalidade=None, incluir_detalhes=False):
    if not estado:
        return {"error": "Estado (UF) é obrigatório.", "status_code": 400}
        
    estado = str(estado).strip().upper()
    cidade_norm = str(cidade).strip() if cidade else ""
    
    # Verificar Cache
    cache_expirado = True
    cache_entry = None
    
    if cidade_norm:
        cache_entry = ConsultaCache.objects.filter(estado=estado, cidade__iexact=cidade_norm).first()
    else:
        cache_entry = ConsultaCache.objects.filter(estado=estado, cidade="").first()
        
    if cache_entry:
        if timezone.now() - cache_entry.atualizado_em < timedelta(hours=CACHE_DURATION_HOURS):
            cache_expirado = False

    avisos = []
    
    if cache_expirado:
        try:
            pack = buscar_imoveis_com_meta(
                estado=estado,
                cidade=cidade_norm or None,
                codigos_modalidade=codigos_modalidade,
                incluir_detalhes=incluir_detalhes,
            )
            
            imoveis_scraped = pack.get("imoveis", [])
            avisos = pack.get("avisos_caixa", [])
            
            # Salvar no Banco de Dados
            if cidade_norm:
                Imovel.objects.filter(estado=estado, cidade__iexact=cidade_norm).delete()
            else:
                Imovel.objects.filter(estado=estado).delete()
                
            for item in imoveis_scraped:
                Imovel.objects.update_or_create(
                    numero_imovel_caixa=item.get("numero_imovel_caixa"),
                    defaults={
                        "titulo": item.get("titulo", ""),
                        "imagem_url": item.get("imagem_url"),
                        "estado": item.get("estado", estado),
                        "cidade": item.get("cidade", cidade_norm),
                        "cidade_codigo_caixa": item.get("cidade_codigo_caixa"),
                        "modalidade": item.get("modalidade", ""),
                        "codigo_modalidade_caixa": item.get("codigo_modalidade_caixa", ""),
                        "preco": item.get("preco", 0.0),
                        "avaliacao": item.get("avaliacao", 0.0),
                        "ocupacao": item.get("ocupacao", "DESCONHECIDO"),
                        "link": item.get("link", ""),
                        "possui_condominio": item.get("possui_condominio", False),
                        "iptu_pendente": item.get("iptu_pendente", False),
                        "sem_matricula_atualizada": item.get("sem_matricula_atualizada", True),
                        "acao_judicial": item.get("acao_judicial", False),
                        "nao_averbado": item.get("nao_averbado", False),
                        "edital": item.get("edital"),
                        "indicio_averbacao_positiva": item.get("indicio_averbacao_positiva", False),
                        "ocupacao_detalhe": item.get("ocupacao_detalhe"),
                        "nao_averbado_detalhe": item.get("nao_averbado_detalhe", False),
                    }
                )
                
            # Atualizar consulta no Cache
            ConsultaCache.objects.update_or_create(
                estado=estado,
                cidade=cidade_norm,
                defaults={"atualizado_em": timezone.now()}
            )
        except ValueError as e:
            return {"error": str(e), "status_code": 400}
        except RuntimeError as e:
            return {"error": str(e), "status_code": 502}
        except Exception as e:
            return {"error": f"Erro inesperado: {str(e)}", "status_code": 500}
    else:
        # Cache ativo! Constrói avisos indicando a data de expiração
        data_cache = cache_entry.atualizado_em.strftime('%d/%m/%Y %H:%M')
        avisos = [f"Resultados obtidos do cache local (atualizado em {data_cache})."]

    # Ler dados do banco
    queryset = Imovel.objects.filter(estado=estado)
    if cidade_norm:
        queryset = queryset.filter(cidade__iexact=cidade_norm)
    if codigos_modalidade:
        queryset = queryset.filter(codigo_modalidade_caixa__in=codigos_modalidade)
        
    imoveis_lista = []
    for item in queryset:
        imoveis_lista.append({
            "numero_imovel_caixa": item.numero_imovel_caixa,
            "titulo": item.titulo,
            "imagem_url": item.imagem_url,
            "estado": item.estado,
            "cidade": item.cidade,
            "cidade_codigo_caixa": item.cidade_codigo_caixa,
            "modalidade": item.modalidade,
            "codigo_modalidade_caixa": item.codigo_modalidade_caixa,
            "preco": item.preco,
            "avaliacao": item.avaliacao,
            "ocupacao": item.ocupacao,
            "link": item.link,
            "possui_condominio": item.possui_condominio,
            "iptu_pendente": item.iptu_pendente,
            "sem_matricula_atualizada": item.sem_matricula_atualizada,
            "acao_judicial": item.acao_judicial,
            "nao_averbado": item.nao_averbado,
            "edital": item.edital,
            "indicio_averbacao_positiva": item.indicio_averbacao_positiva,
            "ocupacao_detalhe": item.ocupacao_detalhe,
            "nao_averbado_detalhe": item.nao_averbado_detalhe,
        })
        
    if com_meta:
        return {"imoveis": imoveis_lista, "avisos_caixa": avisos}
    return imoveis_lista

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


class FavoritoView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        usuario = request.user
        favs = Favorito.objects.filter(usuario=usuario).order_by('-criado_em')
        numeros = [f.numero_imovel_caixa for f in favs]
        
        imoveis = Imovel.objects.filter(numero_imovel_caixa__in=numeros)
        
        resultado = []
        for item in imoveis:
            data = {
                "numero_imovel_caixa": item.numero_imovel_caixa,
                "titulo": item.titulo,
                "imagem_url": item.imagem_url,
                "estado": item.estado,
                "cidade": item.cidade,
                "cidade_codigo_caixa": item.cidade_codigo_caixa,
                "modalidade": item.modalidade,
                "codigo_modalidade_caixa": item.codigo_modalidade_caixa,
                "preco": item.preco,
                "avaliacao": item.avaliacao,
                "ocupacao": item.ocupacao,
                "link": item.link,
                "possui_condominio": item.possui_condominio,
                "iptu_pendente": item.iptu_pendente,
                "sem_matricula_atualizada": item.sem_matricula_atualizada,
                "acao_judicial": item.acao_judicial,
                "nao_averbado": item.nao_averbado,
                "edital": item.edital,
                "indicio_averbacao_positiva": item.indicio_averbacao_positiva,
                "ocupacao_detalhe": item.ocupacao_detalhe,
                "nao_averbado_detalhe": item.nao_averbado_detalhe,
            }
            resultado.append({**data, **gerar_relatorio(data)})
            
        return Response(resultado)

    def post(self, request):
        usuario = request.user
        numero = request.data.get("numero_imovel_caixa")
        if not numero:
            return Response({"detail": "numero_imovel_caixa é obrigatório"}, status=status.HTTP_400_BAD_REQUEST)
            
        favorito, created = Favorito.objects.get_or_create(usuario=usuario, numero_imovel_caixa=numero)
        
        imovel_data = request.data.get("imovel")
        if imovel_data:
            Imovel.objects.update_or_create(
                numero_imovel_caixa=numero,
                defaults={
                    "titulo": imovel_data.get("titulo", ""),
                    "imagem_url": imovel_data.get("imagem_url"),
                    "estado": imovel_data.get("estado", ""),
                    "cidade": imovel_data.get("cidade", ""),
                    "cidade_codigo_caixa": imovel_data.get("cidade_codigo_caixa"),
                    "modalidade": imovel_data.get("modalidade", ""),
                    "codigo_modalidade_caixa": imovel_data.get("codigo_modalidade_caixa", ""),
                    "preco": imovel_data.get("preco", 0.0),
                    "avaliacao": imovel_data.get("avaliacao", 0.0),
                    "ocupacao": imovel_data.get("ocupacao", "DESCONHECIDO"),
                    "link": imovel_data.get("link", ""),
                    "possui_condominio": imovel_data.get("possui_condominio", False),
                    "iptu_pendente": imovel_data.get("iptu_pendente", False),
                    "sem_matricula_atualizada": imovel_data.get("sem_matricula_atualizada", True),
                    "acao_judicial": imovel_data.get("acao_judicial", False),
                    "nao_averbado": imovel_data.get("nao_averbado", False),
                    "edital": imovel_data.get("edital"),
                    "indicio_averbacao_positiva": imovel_data.get("indicio_averbacao_positiva", False),
                    "ocupacao_detalhe": imovel_data.get("ocupacao_detalhe"),
                    "nao_averbado_detalhe": imovel_data.get("nao_averbado_detalhe", False),
                }
            )
        
        return Response({"detail": "Favoritado com sucesso"}, status=status.HTTP_201_CREATED)

    def delete(self, request):
        usuario = request.user
        numero = request.query_params.get("numero_imovel_caixa") or request.data.get("numero_imovel_caixa")
        if not numero:
            return Response({"detail": "numero_imovel_caixa é obrigatório"}, status=status.HTTP_400_BAD_REQUEST)
            
        Favorito.objects.filter(usuario=usuario, numero_imovel_caixa=numero).delete()
        return Response({"detail": "Removido dos favoritos com sucesso"}, status=status.HTTP_200_OK)

