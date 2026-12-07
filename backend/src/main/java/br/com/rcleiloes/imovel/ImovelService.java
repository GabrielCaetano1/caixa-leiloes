package br.com.rcleiloes.imovel;

import br.com.rcleiloes.analise.ComparativoRegional;
import br.com.rcleiloes.analise.DueDiligenceService;
import br.com.rcleiloes.imovel.Enums.Situacao;
import br.com.rcleiloes.imovel.ImovelDtos.ImovelBase;
import br.com.rcleiloes.imovel.ImovelDtos.ImovelEnriquecido;
import br.com.rcleiloes.web.ApiException;
import jakarta.persistence.criteria.Predicate;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ImovelService {

    private final ImovelRepository repo;
    private final DueDiligenceService dueDiligence;

    public ImovelService(ImovelRepository repo, DueDiligenceService dueDiligence) {
        this.repo = repo;
        this.dueDiligence = dueDiligence;
    }

    /** UF obrigatória: em branco vira 400, como no Django. */
    public static String validarUf(String estado) {
        if (estado == null || estado.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Estado (UF) é obrigatório.");
        }
        return estado.strip().toUpperCase(java.util.Locale.ROOT);
    }

    @Transactional(readOnly = true)
    public List<ImovelEnriquecido> buscar(String uf, String cidade, Collection<String> modalidades) {
        return repo.findAll(filtro(uf, cidade, modalidades), Sort.by("id")).stream().map(this::enriquecer).toList();
    }

    @Transactional(readOnly = true)
    public Optional<Instant> ultimaAtualizacao() {
        return repo.ultimaAtualizacao(Situacao.ATIVO);
    }

    public ImovelEnriquecido enriquecer(Imovel imovel) {
        ImovelBase base = ImovelBase.de(imovel);
        return new ImovelEnriquecido(base, dueDiligence.gerar(base.paraAnalise()));
    }

    public ComparativoRegional.Resultado comparar(List<ImovelEnriquecido> itens) {
        return ComparativoRegional.calcular(itens.stream().map(e -> new ComparativoRegional.Item(
                e.imovel().estado(), e.imovel().cidade(), e.imovel().preco(), e.imovel().avaliacao(),
                e.relatorio().desconto(), e.relatorio().scoreFinal(), e.imovel().link())).toList());
    }

    private static Specification<Imovel> filtro(String uf, String cidade, Collection<String> modalidades) {
        String cidadeNorm = Texto.normalizar(cidade);
        return (root, query, cb) -> {
            var cid = root.join("cidade");
            List<Predicate> p = new ArrayList<>();
            p.add(cb.equal(root.get("situacao"), Situacao.ATIVO));
            p.add(cb.equal(cid.get("ufSigla"), uf));
            if (!cidadeNorm.isEmpty()) p.add(cb.equal(cid.get("nomeNormalizado"), cidadeNorm));
            if (modalidades != null && !modalidades.isEmpty()) {
                p.add(root.get("modalidade").get("codigoCaixa").in(modalidades));
            }
            return cb.and(p.toArray(new Predicate[0]));
        };
    }
}
