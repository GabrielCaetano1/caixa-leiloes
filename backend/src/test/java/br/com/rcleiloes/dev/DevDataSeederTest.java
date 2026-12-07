package br.com.rcleiloes.dev;

import static org.assertj.core.api.Assertions.assertThat;

import br.com.rcleiloes.TestcontainersConfiguration;
import br.com.rcleiloes.analise.Relatorio.Decisao;
import br.com.rcleiloes.imovel.ImovelService;
import java.util.Set;
import java.util.stream.Collectors;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.ActiveProfiles;

@SpringBootTest(properties = "app.security.bcrypt-strength=4")
@ActiveProfiles("dev")
@Import(TestcontainersConfiguration.class)
class DevDataSeederTest {

    @Autowired JdbcTemplate jdbc;
    @Autowired ImovelService imoveis;
    @Autowired DevDataSeeder seeder;

    @Test
    void geraDadosVariadosEIdempotentes() {
        // independe da ordem dos testes: o banco é compartilhado e outros testes deixam linhas
        jdbc.execute("TRUNCATE usuario, imovel, cidade RESTART IDENTITY CASCADE");
        seeder.run(null);

        int esperado = DevDataSeeder.CIDADES.values().stream().mapToInt(java.util.List::size).sum() * 6;
        assertThat(jdbc.queryForObject("select count(*) from imovel", Integer.class)).isEqualTo(esperado);
        assertThat(jdbc.queryForObject("select count(*) from usuario", Integer.class)).isEqualTo(2);

        seeder.run(null); // segunda execução não duplica
        assertThat(jdbc.queryForObject("select count(*) from imovel", Integer.class)).isEqualTo(esperado);

        // O conjunto precisa exercitar o produto: as três decisões, vários estados e riscos distintos.
        Set<Decisao> decisoes = java.util.List.of("CE", "SP", "RJ", "MG", "PE").stream()
                .flatMap(uf -> imoveis.buscar(uf, null, null).stream())
                .map(e -> e.relatorio().decisao()).collect(Collectors.toSet());
        assertThat(decisoes).containsExactlyInAnyOrder(Decisao.COMPRAR, Decisao.ANALISAR, Decisao.EVITAR);
        assertThat(jdbc.queryForObject("select count(distinct ocupacao) from imovel", Integer.class)).isEqualTo(4);
        assertThat(jdbc.queryForObject("select count(*) from imovel where titulo_original not like '%FICTÍCIOS%'", Integer.class)).isZero();
    }
}
