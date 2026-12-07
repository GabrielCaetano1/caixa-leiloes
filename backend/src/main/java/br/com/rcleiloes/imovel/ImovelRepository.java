package br.com.rcleiloes.imovel;

import br.com.rcleiloes.imovel.Enums.Situacao;
import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.domain.Sort;

public interface ImovelRepository extends JpaRepository<Imovel, Long>, JpaSpecificationExecutor<Imovel> {

    @Override
    @EntityGraph(attributePaths = {"cidade", "modalidade"})
    List<Imovel> findAll(Specification<Imovel> spec, Sort sort);

    @EntityGraph(attributePaths = {"cidade", "modalidade"})
    Optional<Imovel> findByNumeroCaixa(String numeroCaixa);

    @EntityGraph(attributePaths = {"cidade", "modalidade"})
    List<Imovel> findAllByCidadeUfSigla(String ufSigla);

    @EntityGraph(attributePaths = {"cidade", "modalidade"})
    List<Imovel> findAllByIdIn(Collection<Long> ids);

    @Query("select max(i.atualizadoEm) from Imovel i where i.situacao = :situacao")
    Optional<Instant> ultimaAtualizacao(Situacao situacao);
}
