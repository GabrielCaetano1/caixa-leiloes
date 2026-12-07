package br.com.rcleiloes.testutil;

import static org.assertj.core.api.Assertions.assertThat;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import tools.jackson.databind.JsonNode;

/** Comparação estrutural de JSON: números por valor (90000.0 == 90000.00), campos exatamente iguais. */
public final class JsonParity {
    private JsonParity() {}

    public static void assertIgual(JsonNode esperado, JsonNode atual, String contexto) {
        List<String> divergencias = new ArrayList<>();
        comparar(esperado, atual, contexto, divergencias);
        assertThat(divergencias).as("divergências Java x Django em " + contexto).isEmpty();
    }

    public static void comparar(JsonNode esperado, JsonNode atual, String path, List<String> out) {
        if (esperado == null || atual == null) {
            if (esperado != atual) out.add(path + ": ausente em um dos lados");
            return;
        }
        if (esperado.isNumber() && atual.isNumber()) {
            if (esperado.decimalValue().subtract(atual.decimalValue()).abs().compareTo(new BigDecimal("1e-9")) > 0) {
                out.add(path + ": esperado " + esperado + " mas veio " + atual);
            }
        } else if (esperado.isObject()) {
            if (!atual.isObject()) { out.add(path + ": esperado objeto"); return; }
            esperado.properties().forEach(e -> comparar(e.getValue(), atual.get(e.getKey()), path + "." + e.getKey(), out));
            if (esperado.size() != atual.size()) {
                out.add(path + ": conjunto de campos difere (" + esperado.size() + " x " + atual.size() + ")");
            }
        } else if (esperado.isArray()) {
            if (!atual.isArray() || esperado.size() != atual.size()) { out.add(path + ": tamanho de lista difere"); return; }
            for (int i = 0; i < esperado.size(); i++) comparar(esperado.get(i), atual.get(i), path + "[" + i + "]", out);
        } else if (!esperado.equals(atual)) {
            out.add(path + ": esperado " + esperado + " mas veio " + atual);
        }
    }
}
