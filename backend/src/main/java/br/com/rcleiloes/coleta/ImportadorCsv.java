package br.com.rcleiloes.coleta;

import br.com.rcleiloes.imovel.Cidade;
import br.com.rcleiloes.imovel.CidadeRepository;
import br.com.rcleiloes.imovel.Enums.Situacao;
import br.com.rcleiloes.imovel.Imovel;
import br.com.rcleiloes.imovel.ImovelRepository;
import br.com.rcleiloes.imovel.Modalidade;
import br.com.rcleiloes.imovel.ModalidadeRepository;
import br.com.rcleiloes.imovel.Texto;
import java.time.Instant;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * Importa a lista oficial (CSV) de UMA UF para o banco. Idempotente: imóvel já existente é atualizado
 * (preço, avaliação, descrição) preservando ocupação/sinais já conhecidos; o que sumiu da lista fica RETIRADO.
 * Não acessa a rede: o arquivo é entregue pelo operador (o site da Caixa bloqueia clientes automatizados).
 */
@Service
public class ImportadorCsv {

    public record Relatorio(String uf, int lidos, int novos, int atualizados, int retirados, int descartados,
            int modalidadeDesconhecida) {}

    private final CidadeRepository cidades;
    private final ModalidadeRepository modalidades;
    private final ImovelRepository imoveis;
    private final JdbcTemplate jdbc;

    public ImportadorCsv(CidadeRepository cidades, ModalidadeRepository modalidades, ImovelRepository imoveis,
            JdbcTemplate jdbc) {
        this.cidades = cidades;
        this.modalidades = modalidades;
        this.imoveis = imoveis;
        this.jdbc = jdbc;
    }

    @Transactional
    public Relatorio importar(byte[] arquivo) {
        var lido = CaixaCsvParser.parse(arquivo);
        if (lido.linhas().isEmpty()) {
            throw new IllegalArgumentException("O arquivo não tem nenhum imóvel válido.");
        }
        Set<String> ufs = new HashSet<>();
        lido.linhas().forEach(l -> ufs.add(l.uf()));
        if (ufs.size() != 1) {
            throw new IllegalArgumentException("Envie o arquivo de uma UF por vez (encontradas: " + ufs + ").");
        }
        String uf = ufs.iterator().next();
        Long execucao = jdbc.queryForObject(
                "INSERT INTO coleta_execucao (uf_sigla, status) VALUES (?, 'EM_ANDAMENTO') RETURNING id", Long.class, uf);

        Map<String, Imovel> existentes = new HashMap<>();
        for (Imovel i : imoveis.findAllByCidadeUfSigla(uf)) existentes.put(i.getNumeroCaixa(), i);
        Map<String, Cidade> cacheCidades = new HashMap<>();
        Map<String, Modalidade> mods = new HashMap<>();
        modalidades.findAll().forEach(m -> mods.put(m.getCodigoCaixa(), m));

        int novos = 0, atualizados = 0, semModalidade = 0;
        Set<String> vistos = new HashSet<>();
        Instant agora = Instant.now();
        for (var l : lido.linhas()) {
            Modalidade mod = mods.get(codigoModalidade(l.modalidade()));
            if (mod == null) { semModalidade++; continue; }
            if (!vistos.add(l.numero())) continue; // linha repetida no arquivo
            Cidade cidade = cacheCidades.computeIfAbsent(Texto.normalizar(l.cidade()), k ->
                    cidades.findByUfSiglaAndNomeNormalizado(uf, k).orElseGet(() -> cidades.save(new Cidade(uf, nomeCidade(l.cidade()), null))));

            Imovel i = existentes.get(l.numero());
            if (i == null) {
                i = new Imovel(l.numero(), cidade, mod, titulo(l), link(l), l.preco(), l.avaliacao());
                novos++;
            } else {
                i.atualizarDaLista(cidade, mod, titulo(l), link(l), l.preco(), l.avaliacao(), agora);
                atualizados++;
            }
            i.setTipoImovel(l.tipo());
            i.setEndereco(corta(l.endereco(), 255));
            i.setBairro(corta(l.bairro(), 100));
            i.setAreaM2(CaixaCsvParser.area(l.descricao()));
            i.setQuartos(CaixaCsvParser.quartos(l.descricao()));
            i.setVagas(CaixaCsvParser.vagas(l.descricao()));
            i.setSituacao(Situacao.ATIVO);
            imoveis.save(i);
        }

        int retirados = 0;
        for (var e : existentes.entrySet()) {
            if (!vistos.contains(e.getKey()) && e.getValue().getSituacao() == Situacao.ATIVO) {
                e.getValue().setSituacao(Situacao.RETIRADO);
                imoveis.save(e.getValue());
                retirados++;
            }
        }

        jdbc.update("""
                UPDATE coleta_execucao SET terminada_em = now(), status = ?, itens_lidos = ?, itens_novos = ?,
                       itens_alterados = ? WHERE id = ?""",
                semModalidade > 0 || lido.descartadas() > 0 ? "PARCIAL" : "OK",
                lido.linhas().size(), novos, atualizados, execucao);
        return new Relatorio(uf, lido.linhas().size(), novos, atualizados, retirados, lido.descartadas(), semModalidade);
    }

    /** Nome da modalidade do CSV → código Caixa (14/30/21/33/34); desconhecida → null. */
    static String codigoModalidade(String nome) {
        String n = Texto.normalizar(nome);
        if (n.contains("sfi")) return "14";
        if (n.contains("preferencia")) return "30";
        if (n.contains("licitacao")) return "21";
        if (n.contains("venda direta")) return "34";
        if (n.contains("venda online")) return "33";
        return null;
    }

    private static String titulo(CaixaCsvParser.Linha l) {
        StringBuilder sb = new StringBuilder();
        if (l.tipo() != null) sb.append(l.tipo().toUpperCase()).append(" - ");
        sb.append(l.endereco().isBlank() ? "ENDEREÇO NÃO INFORMADO" : l.endereco());
        if (!l.bairro().isBlank()) sb.append(" - ").append(l.bairro());
        return corta(sb.toString(), 255);
    }

    private static String link(CaixaCsvParser.Linha l) {
        return l.link().isBlank()
                ? "https://venda-imoveis.caixa.gov.br/sistema/detalhe-imovel.asp?hdnimovel=" + l.numero()
                : l.link();
    }

    private static String nomeCidade(String bruto) {
        return corta(bruto.strip(), 100);
    }

    private static String corta(String s, int max) {
        return s == null ? null : s.length() <= max ? s : s.substring(0, max);
    }
}
