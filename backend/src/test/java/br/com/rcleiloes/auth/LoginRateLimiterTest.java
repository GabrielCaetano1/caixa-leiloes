package br.com.rcleiloes.auth;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import org.junit.jupiter.api.Test;

class LoginRateLimiterTest {

    /** Relógio controlável para testar a janela deslizante sem esperar. */
    private static final class RelogioFalso extends Clock {
        Instant agora = Instant.parse("2026-01-01T00:00:00Z");
        @Override public ZoneOffset getZone() { return ZoneOffset.UTC; }
        @Override public Clock withZone(java.time.ZoneId z) { return this; }
        @Override public Instant instant() { return agora; }
    }

    @Test
    void bloqueiaAposMaximoDeFalhasEDesbloqueiaPassadaAJanela() {
        var relogio = new RelogioFalso();
        var limiter = new LoginRateLimiter(3, Duration.ofMinutes(10), relogio);

        for (int i = 0; i < 2; i++) limiter.registrarFalha("a");
        assertThat(limiter.bloqueado("a")).isFalse();
        limiter.registrarFalha("a");
        assertThat(limiter.bloqueado("a")).isTrue();
        assertThat(limiter.bloqueado("outra-chave")).isFalse();

        relogio.agora = relogio.agora.plus(Duration.ofMinutes(11));
        assertThat(limiter.bloqueado("a")).isFalse();
    }

    @Test
    void limparRemoveAsFalhas() {
        var limiter = new LoginRateLimiter(1, Duration.ofMinutes(10), new RelogioFalso());
        limiter.registrarFalha("a");
        assertThat(limiter.bloqueado("a")).isTrue();
        limiter.limpar("a");
        assertThat(limiter.bloqueado("a")).isFalse();
    }
}
