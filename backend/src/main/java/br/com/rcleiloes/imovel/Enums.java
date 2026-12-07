package br.com.rcleiloes.imovel;

/** Enums persistidos como texto (colunas VARCHAR com CHECK no schema). */
public final class Enums {
    private Enums() {}

    public enum Ocupacao { DESOCUPADO, OCUPADO, PROVAVELMENTE_OCUPADO, DESCONHECIDO }

    public enum Situacao { ATIVO, RETIRADO }

    public enum TipoSinal { CONDOMINIO, IPTU, ACAO_JUDICIAL, NAO_AVERBADO, MATRICULA_ATUALIZADA, AVERBACAO_POSITIVA }

    public enum ValorSinal { CONFIRMADO, INDICIO, DESCONHECIDO }

    public enum FonteSinal { LISTA, DETALHE, MANUAL }
}
