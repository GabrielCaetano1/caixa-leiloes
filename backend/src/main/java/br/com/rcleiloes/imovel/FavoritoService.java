package br.com.rcleiloes.imovel;

import br.com.rcleiloes.imovel.ImovelDtos.ImovelEnriquecido;
import br.com.rcleiloes.web.ApiException;
import java.util.Map;
import java.util.List;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class FavoritoService {

    private final FavoritoRepository favoritos;
    private final ImovelRepository imoveis;
    private final ImovelService imovelService;

    public FavoritoService(FavoritoRepository favoritos, ImovelRepository imoveis, ImovelService imovelService) {
        this.favoritos = favoritos;
        this.imoveis = imoveis;
        this.imovelService = imovelService;
    }

    /** Favoritos do usuário, do mais recente para o mais antigo. */
    @Transactional(readOnly = true)
    public List<ImovelEnriquecido> listar(Long usuarioId) {
        var favs = favoritos.findAllByUsuarioIdOrderByCriadoEmDesc(usuarioId);
        Map<Long, Imovel> porId = imoveis.findAllByIdIn(favs.stream().map(Favorito::getImovelId).toList()).stream()
                .collect(Collectors.toMap(Imovel::getId, i -> i));
        return favs.stream().map(f -> porId.get(f.getImovelId())).filter(java.util.Objects::nonNull)
                .map(imovelService::enriquecer).toList();
    }

    /** Idempotente. O cliente só informa o número: dados do imóvel vêm sempre do banco. */
    @Transactional
    public void adicionar(Long usuarioId, String numeroCaixa) {
        Imovel imovel = imoveis.findByNumeroCaixa(numeroCaixa)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Imóvel não encontrado"));
        var chave = new Favorito.Chave(usuarioId, imovel.getId());
        if (!favoritos.existsById(chave)) favoritos.save(new Favorito(usuarioId, imovel.getId()));
    }

    @Transactional
    public void remover(Long usuarioId, String numeroCaixa) {
        imoveis.findByNumeroCaixa(numeroCaixa)
                .ifPresent(i -> favoritos.deleteByUsuarioIdAndImovelId(usuarioId, i.getId()));
    }
}
