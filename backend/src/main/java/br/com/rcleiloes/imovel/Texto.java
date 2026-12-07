package br.com.rcleiloes.imovel;

import java.text.Normalizer;
import java.util.Locale;

/** Normalização de texto para comparar nomes de cidade sem acento/caixa/espaços extras. */
public final class Texto {
    private Texto() {}

    public static String normalizar(String s) {
        if (s == null) return "";
        String semAcento = Normalizer.normalize(s, Normalizer.Form.NFD).replaceAll("\\p{M}+", "");
        return semAcento.strip().toLowerCase(Locale.ROOT).replaceAll("\\s+", " ");
    }
}
