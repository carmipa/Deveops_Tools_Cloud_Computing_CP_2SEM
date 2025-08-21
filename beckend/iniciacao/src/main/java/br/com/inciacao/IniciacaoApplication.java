package br.com.inciacao;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cache.annotation.EnableCaching;

/**
 * Classe principal de inicialização da aplicação Spring Boot.
 * <p>
 * Responsável por bootstrap do contexto, escaneamento dos componentes,
 * e habilitação do sistema de cache global via {@link EnableCaching}.
 * </p>
 *
 * @author Paulo André Carminati
 */
@SpringBootApplication
@EnableCaching
public class IniciacaoApplication {

	/**
	 * Método principal. Ponto de entrada da aplicação Spring Boot.
	 *
	 * @param args argumentos de linha de comando (opcional)
	 */
	public static void main(String[] args) {
		SpringApplication.run(IniciacaoApplication.class, args);
	}

}
