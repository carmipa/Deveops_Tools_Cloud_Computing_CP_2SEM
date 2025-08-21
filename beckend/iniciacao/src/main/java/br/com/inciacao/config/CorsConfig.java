package br.com.inciacao.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

/**
 * Configuração global de CORS para ambiente local de desenvolvimento.
 * <p>
 * Permite o acesso da API pelos front-ends rodando em múltiplas portas (React, Angular, Vite, etc),
 * facilitando integração e testes entre diferentes IDEs e ambientes de desenvolvimento (IntelliJ, WebStorm, VSCode, Visual Studio, etc).
 * <br>
 * As origens permitidas devem ser especificadas na propriedade <b>cors.development.allowed.origins</b>
 * no arquivo <i>application.properties</i>.
 * </p>
 *
 * Exemplo de uso no properties:<br>
 * <code>
 * cors.development.allowed.origins=http://localhost:3000,http://localhost:3001,http://localhost:5173,http://127.0.0.1:4200
 * </code>
 *
 * @author Paulo André Carminati
 */
@Configuration
public class CorsConfig {

    /**
     * Lista de origens permitidas para requisições CORS, lida do application.properties.
     */
    @Value("${cors.development.allowed.origins}")
    private String[] allowedOrigins;

    /**
     * Bean que configura o CORS para toda a aplicação, liberando métodos e headers para as origens informadas.
     *
     * @return WebMvcConfigurer customizado com as configurações de CORS
     */
    @Bean
    public WebMvcConfigurer corsConfigurer() {
        return new WebMvcConfigurer() {
            @Override
            public void addCorsMappings(CorsRegistry registry) {
                registry.addMapping("/**")
                        // Usa o array injetado diretamente, sem precisar do .split()
                        .allowedOrigins(allowedOrigins)
                        .allowedMethods("GET", "POST", "PUT", "DELETE", "PATCH")
                        .allowedHeaders("*");
            }
        };
    }
}
