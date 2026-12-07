package br.com.rcleiloes;

import org.springframework.boot.SpringApplication;

public class TestRcleiloesApplication {

	public static void main(String[] args) {
		SpringApplication.from(RcleiloesApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
