package br.com.rcleiloes.imovel;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "cidade")
public class Cidade {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "uf_sigla", nullable = false, length = 2)
    private String ufSigla;

    @Column(nullable = false, length = 100)
    private String nome;

    @Column(name = "nome_normalizado", nullable = false, length = 100)
    private String nomeNormalizado;

    @Column(name = "codigo_caixa", length = 50)
    private String codigoCaixa;

    protected Cidade() {}

    public Cidade(String ufSigla, String nome, String codigoCaixa) {
        this.ufSigla = ufSigla;
        this.nome = nome;
        this.nomeNormalizado = Texto.normalizar(nome);
        this.codigoCaixa = codigoCaixa;
    }

    public Long getId() { return id; }
    public String getUfSigla() { return ufSigla; }
    public String getNome() { return nome; }
    public String getNomeNormalizado() { return nomeNormalizado; }
    public String getCodigoCaixa() { return codigoCaixa; }
}
