package br.com.rcleiloes.coleta;

import br.com.rcleiloes.web.ApiException;
import java.io.IOException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** Só ADMIN (ver SecurityConfig). Recebe o CSV de uma UF baixado do site da Caixa. */
@RestController
@RequestMapping("/admin/coleta")
public class ColetaController {

    private final ImportadorCsv importador;

    public ColetaController(ImportadorCsv importador) {
        this.importador = importador;
    }

    @PostMapping("/csv")
    public ImportadorCsv.Relatorio importar(@RequestParam("arquivo") MultipartFile arquivo) throws IOException {
        if (arquivo.isEmpty()) throw new ApiException(HttpStatus.BAD_REQUEST, "Arquivo vazio.");
        try {
            return importador.importar(arquivo.getBytes());
        } catch (IllegalArgumentException e) {
            throw new ApiException(HttpStatus.BAD_REQUEST, e.getMessage());
        }
    }
}
