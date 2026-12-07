package br.com.rcleiloes.web;

import org.springframework.http.HttpStatus;

/** Erro de negócio; vira {"detail": mensagem} com o status indicado. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String detail) {
        super(detail);
        this.status = status;
    }

    public HttpStatus status() {
        return status;
    }
}
