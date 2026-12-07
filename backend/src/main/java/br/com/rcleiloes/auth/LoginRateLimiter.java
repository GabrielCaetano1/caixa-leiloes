package br.com.rcleiloes.auth;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.Deque;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/** Limita falhas de login por chave (ip + e-mail) numa janela deslizante, em memória (1 instância). */
@Component
public class LoginRateLimiter {

    private final int maxFalhas;
    private final Duration janela;
    private final Clock clock;
    private final ConcurrentHashMap<String, Deque<Instant>> falhas = new ConcurrentHashMap<>();

    public LoginRateLimiter() {
        this(5, Duration.ofMinutes(15), Clock.systemUTC());
    }

    LoginRateLimiter(int maxFalhas, Duration janela, Clock clock) {
        this.maxFalhas = maxFalhas;
        this.janela = janela;
        this.clock = clock;
    }

    public boolean bloqueado(String chave) {
        Deque<Instant> d = falhas.get(chave);
        if (d == null) return false;
        synchronized (d) {
            podar(d);
            return d.size() >= maxFalhas;
        }
    }

    public void registrarFalha(String chave) {
        Deque<Instant> d = falhas.computeIfAbsent(chave, k -> new ArrayDeque<>());
        synchronized (d) {
            podar(d);
            d.addLast(clock.instant());
        }
    }

    public void limpar(String chave) {
        falhas.remove(chave);
    }

    private void podar(Deque<Instant> d) {
        Instant limite = clock.instant().minus(janela);
        while (!d.isEmpty() && d.peekFirst().isBefore(limite)) d.removeFirst();
    }
}
