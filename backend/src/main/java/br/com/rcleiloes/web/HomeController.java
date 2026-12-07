package br.com.rcleiloes.web;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HomeController {

    @GetMapping("/")
    Map<String, String> home() {
        return Map.of("status", "online", "mensagem", "API RC Leilões (Spring Boot)");
    }
}
