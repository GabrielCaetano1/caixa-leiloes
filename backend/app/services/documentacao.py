"""
Síntese de documentação a partir do que o site da Caixa expõe no HTML.
Não substitui leitura da matrícula no cartório nem do edital em PDF.
"""


def analisar_documentacao(imovel):
    nao_averbado = bool(imovel.get("nao_averbado"))
    indicio_averbacao = bool(imovel.get("indicio_averbacao_positiva"))
    sem_matricula = bool(imovel.get("sem_matricula_atualizada", True))

    if nao_averbado:
        status_averbacao = "NAO_AVERBADO_MENCIONADO"
        nota = "Texto do anúncio menciona não averbação ou pendência de averbação."
    elif indicio_averbacao:
        status_averbacao = "MENCAO_POSITIVA_NO_HTML"
        nota = "Há menção a averbação no texto analisado; confira matrícula e PDF do edital."
    else:
        status_averbacao = "INDETERMINADO_PELO_SITE"
        nota = (
            "Averbação não inferida automaticamente. "
            "Somente edital + matrícula confirmam situação real."
        )

    checklist = [
        "Ler PDF do edital (link em imovel.edital, se existir).",
        "Pedir certidão de matrícula atualizada e ônus ao cartório.",
        "Verificar averbação de benfeitorias e regularidade fiscal (IPTU/condomínio).",
    ]

    return {
        "status_averbacao": status_averbacao,
        "alerta_matricula": bool(sem_matricula),
        "resumo": nota,
        "checklist_cartorio": checklist,
    }
