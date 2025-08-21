package br.com.inciacao.config;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import java.awt.*;
import java.net.URI;

/**
 * Componente utilitário que, ao iniciar a aplicação, abre automaticamente a página
 * do Swagger UI no navegador padrão do sistema operacional.
 * <p>
 * Essa classe deve ser usada apenas em ambientes de desenvolvimento, nunca em produção!
 * </p>
 *
 * @author Paulo André Carminati
 */
@Component
public class SwaggerBrowserLauncher {

    private static final String SWAGGER_URL = "http://localhost:8080/swagger-ui/index.html";

    @EventListener(ApplicationReadyEvent.class)
    public void launchSwaggerUI(ApplicationReadyEvent event) {
        // Imprime link clicável no console para facilitar acesso manual
        System.out.println("\nAcesse a documentação Swagger UI em: " + SWAGGER_URL + "\n");

        if (Desktop.isDesktopSupported()) {
            try {
                Desktop.getDesktop().browse(new URI(SWAGGER_URL));
                System.out.println("Swagger UI aberto automaticamente em: " + SWAGGER_URL);
            } catch (Exception e) {
                System.err.println("Não foi possível abrir o Swagger UI automaticamente: " + e.getMessage());
            }
        } else {
            System.out.println("Abertura automática do Swagger não suportada neste sistema.");
        }
    }
}
