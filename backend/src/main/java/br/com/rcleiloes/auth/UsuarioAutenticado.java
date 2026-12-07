package br.com.rcleiloes.auth;

import br.com.rcleiloes.usuario.Papel;

/** Principal colocado no SecurityContext; dados frescos do banco a cada requisição. */
public record UsuarioAutenticado(Long id, Papel papel) {}
