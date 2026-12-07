package br.com.rcleiloes.imovel;

import br.com.rcleiloes.imovel.Enums.FonteSinal;
import br.com.rcleiloes.imovel.Enums.TipoSinal;
import br.com.rcleiloes.imovel.Enums.ValorSinal;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.IdClass;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.io.Serializable;

@Entity
@Table(name = "imovel_sinal")
@IdClass(ImovelSinal.Chave.class)
public class ImovelSinal {

    public record Chave(Long imovel, TipoSinal tipo) implements Serializable {}

    @Id
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "imovel_id")
    private Imovel imovel;

    @Id
    @Enumerated(EnumType.STRING)
    @Column(length = 40)
    private TipoSinal tipo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ValorSinal valor;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private FonteSinal fonte;

    protected ImovelSinal() {}

    public ImovelSinal(Imovel imovel, TipoSinal tipo, ValorSinal valor, FonteSinal fonte) {
        this.imovel = imovel;
        this.tipo = tipo;
        this.valor = valor;
        this.fonte = fonte;
    }

    public TipoSinal getTipo() { return tipo; }
    public ValorSinal getValor() { return valor; }
    public FonteSinal getFonte() { return fonte; }
}
