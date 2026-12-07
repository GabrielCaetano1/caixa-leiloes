package br.com.rcleiloes.usuario;

import br.com.rcleiloes.auth.LoginRateLimiter;
import br.com.rcleiloes.usuario.UsuarioDtos.AdminAtualizarRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.AtualizarPerfilRequest;
import br.com.rcleiloes.usuario.UsuarioDtos.RegistroRequest;
import br.com.rcleiloes.web.ApiException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    private static final String EMAIL_DUPLICADO = "Email já cadastrado";
    private static final String NAO_ENCONTRADO = "Usuário não encontrado";
    private static final int LIMITE_BCRYPT_BYTES = 72;

    private final UsuarioRepository repo;
    private final PasswordEncoder encoder;
    private final LoginRateLimiter limiter;
    /** Hash descartável: login de e-mail inexistente gasta o mesmo tempo que um com senha errada. */
    private final String hashFalso;

    public UsuarioService(UsuarioRepository repo, PasswordEncoder encoder, LoginRateLimiter limiter) {
        this.repo = repo;
        this.encoder = encoder;
        this.limiter = limiter;
        this.hashFalso = encoder.encode("senha-descartavel");
    }

    @Transactional
    public Usuario registrar(RegistroRequest req) {
        String email = normalizar(req.email());
        if (repo.existsByEmail(email)) throw emailDuplicado();
        var usuario = new Usuario(req.nome().strip(), email, hash(req.senha()));
        return salvar(usuario);
    }

    /**
     * Ordem das verificações igual à do Django: credenciais primeiro, "desativado" depois. Assim a
     * situação da conta só é revelada a quem já provou conhecer a senha.
     */
    @Transactional
    public Usuario login(String emailBruto, String senha, String ip) {
        String email = normalizar(emailBruto);
        String chave = ip + "|" + email;
        if (limiter.bloqueado(chave)) {
            throw new ApiException(HttpStatus.TOO_MANY_REQUESTS, "Muitas tentativas de login. Tente novamente mais tarde.");
        }
        var usuario = repo.findByEmail(email);
        boolean senhaOk = bytes(senha) <= LIMITE_BCRYPT_BYTES
                && encoder.matches(senha, usuario.map(Usuario::getSenhaHash).orElse(hashFalso));
        if (usuario.isEmpty() || !senhaOk) {
            limiter.registrarFalha(chave);
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Email ou senha inválidos");
        }
        if (!usuario.get().isAtivo()) throw new ApiException(HttpStatus.FORBIDDEN, "Usuário desativado");
        limiter.limpar(chave);
        usuario.get().setUltimoLoginEm(Instant.now());
        return usuario.get();
    }

    @Transactional(readOnly = true)
    public Usuario buscar(Long id) {
        return repo.findById(id).orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, NAO_ENCONTRADO));
    }

    @Transactional
    public Usuario atualizarPerfil(Long id, AtualizarPerfilRequest req) {
        var usuario = buscar(id);
        aplicar(usuario, req.nome(), req.email(), req.senha());
        return salvar(usuario);
    }

    @Transactional(readOnly = true)
    public List<Usuario> listar() {
        return repo.findAllByOrderByCriadoEmDesc();
    }

    @Transactional
    public Usuario atualizarComoAdmin(Long id, AdminAtualizarRequest req, Long adminId) {
        var usuario = buscar(id);
        if (id.equals(adminId)
                && ((req.role() != null && req.role() != Papel.ADMIN) || Boolean.FALSE.equals(req.ativo()))) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                    "Você não pode rebaixar nem desativar a sua própria conta.");
        }
        aplicar(usuario, req.nome(), req.email(), req.senha());
        if (req.role() != null) usuario.setPapel(req.role());
        if (req.ativo() != null) usuario.setAtivo(req.ativo());
        return salvar(usuario);
    }

    @Transactional
    public void apagar(Long id, Long adminId) {
        if (id.equals(adminId)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Você não pode apagar a sua própria conta.");
        }
        repo.delete(buscar(id));
    }

    private void aplicar(Usuario usuario, String nome, String email, String senha) {
        if (nome != null) usuario.setNome(nome.strip());
        if (email != null) {
            String novo = normalizar(email);
            if (repo.existsByEmailAndIdNot(novo, usuario.getId())) throw emailDuplicado();
            usuario.setEmail(novo);
        }
        if (senha != null) usuario.setSenhaHash(hash(senha));
    }

    private Usuario salvar(Usuario usuario) {
        try {
            return repo.saveAndFlush(usuario);
        } catch (DataIntegrityViolationException e) { // corrida entre dois cadastros com o mesmo e-mail
            throw emailDuplicado();
        }
    }

    private String hash(String senha) {
        if (bytes(senha) > LIMITE_BCRYPT_BYTES) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A senha pode ter no máximo 72 bytes.");
        }
        return encoder.encode(senha);
    }

    private static int bytes(String s) {
        return s.getBytes(StandardCharsets.UTF_8).length;
    }

    private static ApiException emailDuplicado() {
        return new ApiException(HttpStatus.BAD_REQUEST, EMAIL_DUPLICADO);
    }

    static String normalizar(String email) {
        return email.strip().toLowerCase(Locale.ROOT);
    }
}
