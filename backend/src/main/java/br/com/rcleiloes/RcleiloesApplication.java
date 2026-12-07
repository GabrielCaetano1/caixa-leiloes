package br.com.rcleiloes;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class RcleiloesApplication {

    public static void main(String[] args) {
        SpringApplication.run(RcleiloesApplication.class, args);
    }
}
