package br.com.rcleiloes.imovel;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CidadeRepository extends JpaRepository<Cidade, Long> {

    Optional<Cidade> findByUfSiglaAndNomeNormalizado(String ufSigla, String nomeNormalizado);
}
