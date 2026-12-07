package br.com.rcleiloes.imovel;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "modalidade")
public class Modalidade {

    @Id
    @Column(name = "codigo_caixa", length = 10)
    private String codigoCaixa;

    @Column(nullable = false, length = 100)
    private String nome;

    protected Modalidade() {}

    public String getCodigoCaixa() { return codigoCaixa; }
    public String getNome() { return nome; }
}
