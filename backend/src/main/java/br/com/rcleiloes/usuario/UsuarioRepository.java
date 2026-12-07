package br.com.rcleiloes.usuario;

import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    @Query("select u from Usuario u where lower(u.email) = lower(:email)")
    Optional<Usuario> findByEmail(String email);

    @Query("select count(u) > 0 from Usuario u where lower(u.email) = lower(:email) and u.id <> :id")
    boolean existsByEmailAndIdNot(String email, Long id);

    @Query("select count(u) > 0 from Usuario u where lower(u.email) = lower(:email)")
    boolean existsByEmail(String email);

    Optional<Usuario> findByIdAndAtivoTrue(Long id);

    List<Usuario> findAllByOrderByCriadoEmDesc();
}
