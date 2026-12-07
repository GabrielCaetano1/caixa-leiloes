package br.com.rcleiloes.imovel;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.Instant;

@Entity
@Table(name = "favorito")
@IdClass(Favorito.Chave.class)
public class Favorito {

    public record Chave(Long usuarioId, Long imovelId) implements Serializable {}

    @Id
    @Column(name = "usuario_id")
    private Long usuarioId;

    @Id
    @Column(name = "imovel_id")
    private Long imovelId;

    @Column(name = "criado_em", nullable = false, updatable = false)
    private Instant criadoEm = Instant.now();

    protected Favorito() {}

    public Favorito(Long usuarioId, Long imovelId) {
        this.usuarioId = usuarioId;
        this.imovelId = imovelId;
    }

    public Long getUsuarioId() { return usuarioId; }
    public Long getImovelId() { return imovelId; }
    public Instant getCriadoEm() { return criadoEm; }
}
