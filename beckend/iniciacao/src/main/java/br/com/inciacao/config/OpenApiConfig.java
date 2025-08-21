package br.com.inciacao.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuração do Swagger/OpenAPI para geração automática de documentação interativa da API REST.
 */
@Configuration
public class OpenApiConfig {

    /**
     * Configura a documentação OpenAPI da aplicação.
     *
     * @return objeto OpenAPI customizado com título e descrição
     */
    @Bean
    public OpenAPI customOpenAPI() {
        return new OpenAPI()
                .info(new Info()
                        .title("API Clientes e Produtos")
                        .version("1.0.0")
                        .description("Documentação automática da API de Clientes e Produtos"));
    }
}
