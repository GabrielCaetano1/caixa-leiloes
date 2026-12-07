package br.com.rcleiloes.coleta;

import br.com.rcleiloes.imovel.Texto;
import java.math.BigDecimal;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.CodingErrorAction;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Lê a lista oficial de imóveis da Caixa (Lista_imoveis_UF.csv): separador ";", normalmente ISO-8859-1, com
 * linhas de título antes do cabeçalho. As colunas são achadas pelo NOME do cabeçalho (não pela posição),
 * então pequenas mudanças de ordem não quebram a leitura.
 */
public final class CaixaCsvParser {

    public record Linha(String numero, String uf, String cidade, String bairro, String endereco,
            BigDecimal preco, BigDecimal avaliacao, String descricao, String modalidade, String link) {

        /** Tipo do imóvel: o que vem antes da primeira vírgula da descrição ("Casa", "Apartamento"...). */
        public String tipo() {
            if (descricao == null || descricao.isBlank()) return null;
            int i = descricao.indexOf(',');
            String t = (i < 0 ? descricao : descricao.substring(0, i)).strip();
            return t.isEmpty() ? null : t;
        }
    }

    public record Resultado(List<Linha> linhas, int descartadas) {}

    private static final Pattern AREA_PRIVATIVA = Pattern.compile("([\\d.,]+)\\s*de\\s*[áa]rea\\s*privativa", Pattern.CASE_INSENSITIVE);
    private static final Pattern AREA_TOTAL = Pattern.compile("([\\d.,]+)\\s*de\\s*[áa]rea\\s*total", Pattern.CASE_INSENSITIVE);
    private static final Pattern AREA_TERRENO = Pattern.compile("([\\d.,]+)\\s*de\\s*[áa]rea\\s*do\\s*terreno", Pattern.CASE_INSENSITIVE);
    private static final Pattern QUARTOS = Pattern.compile("(\\d+)\\s*qto", Pattern.CASE_INSENSITIVE);
    private static final Pattern VAGAS = Pattern.compile("(\\d+)\\s*vaga", Pattern.CASE_INSENSITIVE);

    private CaixaCsvParser() {}

    public static Resultado parse(byte[] bytes) {
        String texto = decodificar(bytes);
        String[] linhas = texto.split("\\r?\\n");

        int cab = -1;
        Map<String, Integer> col = new HashMap<>();
        for (int i = 0; i < linhas.length && cab < 0; i++) {
            Map<String, Integer> candidato = mapearCabecalho(dividir(linhas[i]));
            if (candidato.keySet().containsAll(List.of("numero", "uf", "cidade", "preco", "avaliacao"))) {
                cab = i;
                col = candidato;
            }
        }
        if (cab < 0) throw new IllegalArgumentException(
                "Cabeçalho não encontrado: o arquivo não parece ser a lista de imóveis da Caixa (CSV).");

        List<Linha> ok = new ArrayList<>();
        int descartadas = 0;
        for (int i = cab + 1; i < linhas.length; i++) {
            if (linhas[i].isBlank()) continue;
            List<String> c = dividir(linhas[i]);
            String numero = campo(c, col, "numero");
            String uf = campo(c, col, "uf");
            String cidade = campo(c, col, "cidade");
            BigDecimal preco = dinheiro(campo(c, col, "preco"));
            BigDecimal aval = dinheiro(campo(c, col, "avaliacao"));
            if (numero.isEmpty() || uf.length() != 2 || cidade.isEmpty() || preco == null || aval == null) {
                descartadas++;
                continue;
            }
            ok.add(new Linha(numero, uf.toUpperCase(), cidade, campo(c, col, "bairro"), campo(c, col, "endereco"),
                    preco, aval, campo(c, col, "descricao"), campo(c, col, "modalidade"), campo(c, col, "link")));
        }
        return new Resultado(ok, descartadas);
    }

    /** UTF-8 estrito se válido (com ou sem BOM); senão ISO-8859-1, que é o que a Caixa publica. */
    static String decodificar(byte[] bytes) {
        try {
            var dec = StandardCharsets.UTF_8.newDecoder()
                    .onMalformedInput(CodingErrorAction.REPORT).onUnmappableCharacter(CodingErrorAction.REPORT);
            String s = dec.decode(ByteBuffer.wrap(bytes)).toString();
            return s.startsWith("﻿") ? s.substring(1) : s;
        } catch (CharacterCodingException e) {
            return new String(bytes, StandardCharsets.ISO_8859_1);
        }
    }

    private static Map<String, Integer> mapearCabecalho(List<String> celulas) {
        Map<String, Integer> m = new HashMap<>();
        for (int i = 0; i < celulas.size(); i++) {
            String n = Texto.normalizar(celulas.get(i)).replaceAll("[^a-z0-9 ]", "").strip();
            if (n.contains("imovel") && n.startsWith("n")) m.putIfAbsent("numero", i);
            else if (n.equals("uf")) m.putIfAbsent("uf", i);
            else if (n.equals("cidade")) m.putIfAbsent("cidade", i);
            else if (n.equals("bairro")) m.putIfAbsent("bairro", i);
            else if (n.startsWith("endereco")) m.putIfAbsent("endereco", i);
            else if (n.equals("preco")) m.putIfAbsent("preco", i);
            else if (n.contains("avaliacao")) m.putIfAbsent("avaliacao", i);
            else if (n.startsWith("descricao")) m.putIfAbsent("descricao", i);
            else if (n.startsWith("modalidade")) m.putIfAbsent("modalidade", i);
            else if (n.startsWith("link")) m.putIfAbsent("link", i);
        }
        return m;
    }

    /** Divide por ";" respeitando campos entre aspas. */
    static List<String> dividir(String linha) {
        List<String> out = new ArrayList<>();
        StringBuilder atual = new StringBuilder();
        boolean aspas = false;
        for (int i = 0; i < linha.length(); i++) {
            char ch = linha.charAt(i);
            if (ch == '"') {
                if (aspas && i + 1 < linha.length() && linha.charAt(i + 1) == '"') { atual.append('"'); i++; }
                else aspas = !aspas;
            } else if (ch == ';' && !aspas) {
                out.add(atual.toString().strip());
                atual.setLength(0);
            } else atual.append(ch);
        }
        out.add(atual.toString().strip());
        return out;
    }

    private static String campo(List<String> c, Map<String, Integer> col, String nome) {
        Integer i = col.get(nome);
        return i == null || i >= c.size() ? "" : c.get(i);
    }

    /** "R$ 1.250.000,50" ou "1.250.000,50" → 1250000.50; inválido → null. */
    static BigDecimal dinheiro(String s) {
        if (s == null) return null;
        String limpo = s.replace("R$", "").replace(".", "").replace(",", ".").replaceAll("[^0-9.\\-]", "");
        if (limpo.isEmpty()) return null;
        try {
            return new BigDecimal(limpo);
        } catch (NumberFormatException e) {
            return null;
        }
    }

    /** Área em m²: privativa, senão total, senão terreno. Na descrição o decimal usa ponto ("66.00"). */
    public static BigDecimal area(String descricao) {
        for (Pattern p : List.of(AREA_PRIVATIVA, AREA_TOTAL, AREA_TERRENO)) {
            Matcher m = p.matcher(descricao == null ? "" : descricao);
            if (m.find()) {
                try {
                    BigDecimal v = new BigDecimal(m.group(1).replace(",", "."));
                    if (v.signum() > 0) return v;
                } catch (NumberFormatException ignored) { /* tenta o próximo padrão */ }
            }
        }
        return null;
    }

    public static Short quartos(String descricao) { return inteiro(QUARTOS, descricao); }

    public static Short vagas(String descricao) { return inteiro(VAGAS, descricao); }

    private static Short inteiro(Pattern p, String s) {
        Matcher m = p.matcher(s == null ? "" : s);
        if (!m.find()) return null;
        int v = Integer.parseInt(m.group(1));
        return v > Short.MAX_VALUE ? null : (short) v;
    }
}
