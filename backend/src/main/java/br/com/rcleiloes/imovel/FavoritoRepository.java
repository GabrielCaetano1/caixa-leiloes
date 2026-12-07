package br.com.rcleiloes.imovel;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface FavoritoRepository extends JpaRepository<Favorito, Favorito.Chave> {

    List<Favorito> findAllByUsuarioIdOrderByCriadoEmDesc(Long usuarioId);

    void deleteByUsuarioIdAndImovelId(Long usuarioId, Long imovelId);
}
