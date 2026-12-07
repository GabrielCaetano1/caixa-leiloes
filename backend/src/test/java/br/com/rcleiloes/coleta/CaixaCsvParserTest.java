package br.com.rcleiloes.coleta;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class CaixaCsvParserTest {

    /** Formato da lista oficial (dados FICTÍCIOS): título, linha em branco, cabeçalho e ISO-8859-1. */
    static final String CSV = """
            Lista de Imóveis da Caixa;;;;;;;;;;
            ;;;;;;;;;;
             N° do imóvel;UF;Cidade;Bairro;Endereço;Preço;Valor de avaliação;Desconto;Descrição;Modalidade de venda;Link de acesso
            8800001;SP;SÃO PAULO;VILA NOVA;RUA FICTÍCIA, 10;150.000,00;300.000,00;50,00;Apartamento, 66.00 de área total, 55.50 de área privativa, 0.00 de área do terreno, 2 qto(s), 1 vaga(s);Venda Online;https://exemplo.invalid/1
            8800002;SP;CAMPINAS;CENTRO;RUA B, 20;90.500,50;100.000,00;9,50;Casa, 120.00 de área total, 0.00 de área privativa, 300.00 de área do terreno, 3 qto(s);Leilão SFI - Edital Único;
            ;SP;LIXO;;;;;;;;
            """;

    static byte[] iso() { return CSV.getBytes(StandardCharsets.ISO_8859_1); }

    @Test
    void lePorNomeDeColunaEConvertePrecosBrasileiros() {
        var r = CaixaCsvParser.parse(iso());
        assertThat(r.linhas()).hasSize(2);
        assertThat(r.descartadas()).isEqualTo(1);
        var a = r.linhas().get(0);
        assertThat(a.numero()).isEqualTo("8800001");
        assertThat(a.cidade()).isEqualTo("SÃO PAULO"); // acento preservado (ISO-8859-1)
        assertThat(a.preco()).isEqualByComparingTo("150000.00");
        assertThat(r.linhas().get(1).preco()).isEqualByComparingTo("90500.50");
        assertThat(a.tipo()).isEqualTo("Apartamento");
    }

    @Test
    void extraiAreaQuartosEVagasDaDescricao() {
        var d1 = "Apartamento, 66.00 de área total, 55.50 de área privativa, 0.00 de área do terreno, 2 qto(s), 1 vaga(s)";
        assertThat(CaixaCsvParser.area(d1)).isEqualByComparingTo(new BigDecimal("55.50")); // privativa vence
        assertThat(CaixaCsvParser.quartos(d1)).isEqualTo((short) 2);
        assertThat(CaixaCsvParser.vagas(d1)).isEqualTo((short) 1);
        var d2 = "Casa, 120.00 de área total, 0.00 de área privativa, 300.00 de área do terreno";
        assertThat(CaixaCsvParser.area(d2)).isEqualByComparingTo("120.00"); // privativa 0 → total
        assertThat(CaixaCsvParser.quartos(d2)).isNull();
    }

    @Test
    void tambemAceitaUtf8ComBom() {
        byte[] utf8 = ("﻿" + CSV).getBytes(StandardCharsets.UTF_8);
        assertThat(CaixaCsvParser.parse(utf8).linhas().get(0).cidade()).isEqualTo("SÃO PAULO");
    }

    @Test
    void arquivoQueNaoEhDaCaixaEhRecusado() {
        assertThatThrownBy(() -> CaixaCsvParser.parse("a;b;c\n1;2;3".getBytes()))
                .isInstanceOf(IllegalArgumentException.class).hasMessageContaining("Cabeçalho");
    }

    @Test
    void mapeiaModalidades() {
        assertThat(ImportadorCsv.codigoModalidade("Venda Direta Online")).isEqualTo("34");
        assertThat(ImportadorCsv.codigoModalidade("Venda Online")).isEqualTo("33");
        assertThat(ImportadorCsv.codigoModalidade("Leilão SFI - Edital Único")).isEqualTo("14");
        assertThat(ImportadorCsv.codigoModalidade("Licitação Aberta")).isEqualTo("21");
        assertThat(ImportadorCsv.codigoModalidade("Exercício de Direito de Preferência")).isEqualTo("30");
        assertThat(ImportadorCsv.codigoModalidade("Outra")).isNull();
    }
}
