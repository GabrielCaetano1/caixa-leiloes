package br.com.rcleiloes.usuario;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

/** Papel do usuário. No JSON e no banco o valor é minúsculo ("user"/"admin"), como no backend Django. */
public enum Papel {
    USER("user"),
    ADMIN("admin");

    private final String valor;

    Papel(String valor) {
        this.valor = valor;
    }

    @JsonValue
    public String valor() {
        return valor;
    }

    @JsonCreator
    public static Papel deValor(String valor) {
        for (Papel p : values()) {
            if (p.valor.equals(valor)) return p;
        }
        throw new IllegalArgumentException("Papel inválido: " + valor);
    }
}
