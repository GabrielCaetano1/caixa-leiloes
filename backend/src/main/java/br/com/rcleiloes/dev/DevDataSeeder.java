package br.com.rcleiloes.dev;

import br.com.rcleiloes.imovel.Cidade;
import br.com.rcleiloes.imovel.CidadeRepository;
import br.com.rcleiloes.imovel.Enums.FonteSinal;
import br.com.rcleiloes.imovel.Enums.Ocupacao;
import br.com.rcleiloes.imovel.Enums.TipoSinal;
import br.com.rcleiloes.imovel.Enums.ValorSinal;
import br.com.rcleiloes.imovel.Imovel;
import br.com.rcleiloes.imovel.ImovelRepository;
import br.com.rcleiloes.imovel.ImovelSinal;
import br.com.rcleiloes.imovel.Modalidade;
import br.com.rcleiloes.imovel.ModalidadeRepository;
import br.com.rcleiloes.imovel.Texto;
import br.com.rcleiloes.usuario.Papel;
import br.com.rcleiloes.usuario.Usuario;
import br.com.rcleiloes.usuario.UsuarioRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.Random;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Dados FICTÍCIOS para desenvolvimento (perfil "dev"). Determinístico (semente fixa) e idempotente.
 * Nada aqui vem da Caixa: nomes de rua, valores e links são inventados (domínio .invalid).
 */
@Component
@Profile("dev")
public class DevDataSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevDataSeeder.class);

    static final Map<String, List<String>> CIDADES = Map.of(
            "CE", List.of("Fortaleza", "Caucaia", "Sobral", "Juazeiro do Norte"),
            "SP", List.of("São Paulo", "Campinas", "Santos", "Ribeirão Preto"),
            "RJ", List.of("Rio de Janeiro", "Niterói", "Petrópolis"),
            "MG", List.of("Belo Horizonte", "Uberlândia", "Juiz de Fora"),
            "PE", List.of("Recife", "Olinda", "Caruaru"));
    private static final List<String> TIPOS = List.of("Casa", "Apartamento", "Terreno", "Sala comercial", "Galpão");
    private static final List<String> RUAS = List.of("Rua das Acácias", "Avenida Central", "Rua do Comércio",
            "Travessa das Flores", "Rua Projetada 12", "Avenida Beira-Mar", "Rua dos Ipês", "Alameda das Palmeiras");
    private static final List<String> BAIRROS = List.of("Centro", "Jardim Primavera", "Vila Nova", "Boa Vista",
            "São José", "Parque Industrial", "Aldeota", "Santa Rita");
    private static final int IMOVEIS_POR_CIDADE = 6;

    private final CidadeRepository cidades;
    private final ModalidadeRepository modalidades;
    private final ImovelRepository imoveis;
    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final String senhaDev;

    public DevDataSeeder(CidadeRepository cidades, ModalidadeRepository modalidades, ImovelRepository imoveis,
            UsuarioRepository usuarios, PasswordEncoder encoder, @Value("${app.dev.senha}") String senhaDev) {
        this.cidades = cidades;
        this.modalidades = modalidades;
        this.imoveis = imoveis;
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.senhaDev = senhaDev;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (usuarios.count() == 0) criarUsuarios();
        if (imoveis.count() == 0) criarImoveis();
    }

    private void criarUsuarios() {
        var admin = new Usuario("Admin Dev", "admin@dev.local", encoder.encode(senhaDev));
        admin.setPapel(Papel.ADMIN);
        usuarios.save(admin);
        usuarios.save(new Usuario("Usuário Dev", "user@dev.local", encoder.encode(senhaDev)));
        log.warn("DEV: usuários criados (admin@dev.local e user@dev.local). Perfil dev não deve ir para produção.");
    }

    private void criarImoveis() {
        Random rnd = new Random(42);
        List<Modalidade> mods = modalidades.findAll();
        int numero = 1;
        int total = 0;
        for (var uf : new java.util.TreeMap<>(CIDADES).entrySet()) {
            for (String nome : uf.getValue()) {
                Cidade cidade = cidades.findByUfSiglaAndNomeNormalizado(uf.getKey(), Texto.normalizar(nome))
                        .orElseGet(() -> cidades.save(new Cidade(uf.getKey(), nome, String.valueOf(1000 + rnd.nextInt(8999)))));
                for (int i = 0; i < IMOVEIS_POR_CIDADE; i++, numero++, total++) {
                    imoveis.save(novoImovel(rnd, cidade, mods.get(rnd.nextInt(mods.size())), numero));
                }
            }
        }
        log.warn("DEV: {} imóveis FICTÍCIOS criados.", total);
    }

    private Imovel novoImovel(Random rnd, Cidade cidade, Modalidade modalidade, int numero) {
        String tipo = TIPOS.get(rnd.nextInt(TIPOS.size()));
        String rua = RUAS.get(rnd.nextInt(RUAS.size()));
        String bairro = BAIRROS.get(rnd.nextInt(BAIRROS.size()));
        int num = 1 + rnd.nextInt(2000);

        // Um a cada 9 imóveis é uma "boa oportunidade" deliberada: com as regras atuais, COMPRAR exige desconto
        // > 50%, preço < 250 mil, desocupado, sem débitos/pendências e matrícula atualizada confirmada.
        boolean oportunidade = numero % 9 == 0;
        long avaliacao = oportunidade ? (180 + rnd.nextInt(220)) * 1000L : (90 + rnd.nextInt(810)) * 1000L;
        double desconto = oportunidade ? 0.52 + rnd.nextDouble() * 0.08 : descontoSorteado(rnd);
        BigDecimal preco = BigDecimal.valueOf(avaliacao * (1 - desconto)).divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP)
                .multiply(BigDecimal.valueOf(100));

        String numeroCaixa = String.format("88%05d", numero);
        String titulo = String.format("%s - %s, %d - %s [DADOS FICTÍCIOS]", tipo.toUpperCase(), rua.toUpperCase(), num, bairro.toUpperCase());
        var imovel = new Imovel(numeroCaixa, cidade, modalidade, titulo, "https://exemplo.invalid/imovel/" + numeroCaixa,
                preco, BigDecimal.valueOf(avaliacao));
        imovel.setTipoImovel(tipo);
        imovel.setEndereco(rua + ", " + num);
        imovel.setBairro(bairro);
        imovel.setAreaM2(BigDecimal.valueOf(40 + rnd.nextInt(360)));
        if (!tipo.equals("Terreno") && !tipo.equals("Galpão")) {
            imovel.setQuartos((short) rnd.nextInt(5));
            imovel.setVagas((short) rnd.nextInt(4));
        }
        imovel.setOcupacao(oportunidade ? Ocupacao.DESOCUPADO : ocupacaoSorteada(rnd));

        sinal(rnd, imovel, TipoSinal.CONDOMINIO, oportunidade ? 0 : 0.30);
        sinal(rnd, imovel, TipoSinal.IPTU, oportunidade ? 0 : 0.20);
        sinal(rnd, imovel, TipoSinal.ACAO_JUDICIAL, oportunidade ? 0 : 0.10);
        sinal(rnd, imovel, TipoSinal.NAO_AVERBADO, oportunidade ? 0 : 0.10);
        sinal(rnd, imovel, TipoSinal.AVERBACAO_POSITIVA, 0.20);
        if (oportunidade || rnd.nextDouble() < 0.15) {
            imovel.adicionarSinal(new ImovelSinal(imovel, TipoSinal.MATRICULA_ATUALIZADA, ValorSinal.CONFIRMADO, FonteSinal.MANUAL));
        }
        return imovel;
    }

    private static void sinal(Random rnd, Imovel imovel, TipoSinal tipo, double probabilidade) {
        if (rnd.nextDouble() < probabilidade) {
            ValorSinal valor = rnd.nextBoolean() ? ValorSinal.CONFIRMADO : ValorSinal.INDICIO;
            imovel.adicionarSinal(new ImovelSinal(imovel, tipo, valor, FonteSinal.LISTA));
        }
    }

    private static double descontoSorteado(Random rnd) {
        double r = rnd.nextDouble();
        if (r < 0.20) return rnd.nextDouble() * 0.10;            // até 10%
        if (r < 0.50) return 0.10 + rnd.nextDouble() * 0.15;     // 10–25%
        if (r < 0.75) return 0.25 + rnd.nextDouble() * 0.15;     // 25–40%
        return 0.40 + rnd.nextDouble() * 0.25;                   // 40–65%
    }

    private static Ocupacao ocupacaoSorteada(Random rnd) {
        int r = rnd.nextInt(100);
        if (r < 45) return Ocupacao.DESOCUPADO;
        if (r < 75) return Ocupacao.OCUPADO;
        if (r < 85) return Ocupacao.PROVAVELMENTE_OCUPADO;
        return Ocupacao.DESCONHECIDO;
    }
}
