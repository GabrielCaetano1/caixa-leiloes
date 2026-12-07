package br.com.rcleiloes.imovel;

import br.com.rcleiloes.imovel.Enums.Ocupacao;
import br.com.rcleiloes.imovel.Enums.Situacao;
import br.com.rcleiloes.imovel.Enums.TipoSinal;
import br.com.rcleiloes.imovel.Enums.ValorSinal;
import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.hibernate.annotations.BatchSize;

@Entity
@Table(name = "imovel")
public class Imovel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "numero_caixa", nullable = false, length = 50)
    private String numeroCaixa;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "cidade_id")
    private Cidade cidade;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "modalidade_codigo")
    private Modalidade modalidade;

    @Column(name = "tipo_imovel", length = 50) private String tipoImovel;
    private String endereco;
    @Column(length = 100) private String bairro;
    @Column(name = "area_m2") private BigDecimal areaM2;
    private Short quartos;
    private Short vagas;

    @Column(name = "titulo_original", nullable = false) private String tituloOriginal;
    @Column(name = "imagem_url") private String imagemUrl;
    @Column(nullable = false) private String link;
    @Column(name = "edital_url") private String editalUrl;

    @Column(nullable = false) private BigDecimal preco;
    @Column(nullable = false) private BigDecimal avaliacao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Ocupacao ocupacao = Ocupacao.DESCONHECIDO;

    @Column(name = "ocupacao_detalhe", length = 100) private String ocupacaoDetalhe;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Situacao situacao = Situacao.ATIVO;

    @Column(name = "primeira_vez_visto_em", nullable = false) private Instant primeiraVezVistoEm = Instant.now();
    @Column(name = "ultima_vez_visto_em", nullable = false) private Instant ultimaVezVistoEm = Instant.now();
    @Column(name = "atualizado_em", nullable = false) private Instant atualizadoEm = Instant.now();

    @OneToMany(mappedBy = "imovel", cascade = CascadeType.ALL, orphanRemoval = true)
    @BatchSize(size = 200)
    private List<ImovelSinal> sinais = new ArrayList<>();

    protected Imovel() {}

    public Imovel(String numeroCaixa, Cidade cidade, Modalidade modalidade, String tituloOriginal, String link,
            BigDecimal preco, BigDecimal avaliacao) {
        this.numeroCaixa = numeroCaixa;
        this.cidade = cidade;
        this.modalidade = modalidade;
        this.tituloOriginal = tituloOriginal;
        this.link = link;
        this.preco = preco;
        this.avaliacao = avaliacao;
    }

    /** Sinal presente com valor CONFIRMADO ou INDICIO (DESCONHECIDO e ausência contam como "sem sinal"). */
    public boolean temSinal(TipoSinal tipo) {
        return sinais.stream().anyMatch(s -> s.getTipo() == tipo && s.getValor() != ValorSinal.DESCONHECIDO);
    }

    /** Matrícula atualizada conferida; sem essa confirmação a análise assume "matrícula não verificada". */
    public boolean matriculaAtualizadaConfirmada() {
        return sinais.stream().anyMatch(
                s -> s.getTipo() == TipoSinal.MATRICULA_ATUALIZADA && s.getValor() == ValorSinal.CONFIRMADO);
    }

    public void adicionarSinal(ImovelSinal sinal) { sinais.add(sinal); }

    /** Atualiza os campos que vêm da lista oficial, preservando ocupação e sinais já conhecidos. */
    public void atualizarDaLista(Cidade cidade, Modalidade modalidade, String titulo, String link,
            BigDecimal preco, BigDecimal avaliacao, Instant visto) {
        this.cidade = cidade;
        this.modalidade = modalidade;
        this.tituloOriginal = titulo;
        this.link = link;
        this.preco = preco;
        this.avaliacao = avaliacao;
        this.ultimaVezVistoEm = visto;
        this.atualizadoEm = visto;
    }

    public Long getId() { return id; }
    public String getNumeroCaixa() { return numeroCaixa; }
    public Cidade getCidade() { return cidade; }
    public Modalidade getModalidade() { return modalidade; }
    public String getTipoImovel() { return tipoImovel; }
    public void setTipoImovel(String v) { this.tipoImovel = v; }
    public String getEndereco() { return endereco; }
    public void setEndereco(String v) { this.endereco = v; }
    public String getBairro() { return bairro; }
    public void setBairro(String v) { this.bairro = v; }
    public BigDecimal getAreaM2() { return areaM2; }
    public void setAreaM2(BigDecimal v) { this.areaM2 = v; }
    public Short getQuartos() { return quartos; }
    public void setQuartos(Short v) { this.quartos = v; }
    public Short getVagas() { return vagas; }
    public void setVagas(Short v) { this.vagas = v; }
    public String getTituloOriginal() { return tituloOriginal; }
    public String getImagemUrl() { return imagemUrl; }
    public void setImagemUrl(String v) { this.imagemUrl = v; }
    public String getLink() { return link; }
    public String getEditalUrl() { return editalUrl; }
    public void setEditalUrl(String v) { this.editalUrl = v; }
    public BigDecimal getPreco() { return preco; }
    public BigDecimal getAvaliacao() { return avaliacao; }
    public Ocupacao getOcupacao() { return ocupacao; }
    public void setOcupacao(Ocupacao v) { this.ocupacao = v; }
    public String getOcupacaoDetalhe() { return ocupacaoDetalhe; }
    public void setOcupacaoDetalhe(String v) { this.ocupacaoDetalhe = v; }
    public Situacao getSituacao() { return situacao; }
    public void setSituacao(Situacao v) { this.situacao = v; }
}
