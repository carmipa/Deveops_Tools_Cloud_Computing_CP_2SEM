//package br.com.inciacao.config;
//
//import org.springframework.context.MessageSource;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//import org.springframework.context.support.ReloadableResourceBundleMessageSource;
//import org.springframework.web.servlet.LocaleResolver;
//import org.springframework.web.servlet.i18n.AcceptHeaderLocaleResolver;
//
//import java.util.Locale;
//
///**
// * Configuração de Internacionalização (I18N) para a aplicação Spring Boot.
// * <p>
// * Define o {@link LocaleResolver} para determinar o idioma do usuário com base no cabeçalho HTTP "Accept-Language".
// * Também registra um {@link MessageSource} responsável por carregar os arquivos de mensagens
// * (ex: messages.properties, messages_en.properties) para tradução automática de mensagens de validação e exceções.
// * </p>
// *
// * <p>
// * Por padrão, o idioma utilizado será português do Brasil ("pt-BR"), mas qualquer idioma suportado pelos arquivos de
// * mensagens será selecionado automaticamente conforme o cabeçalho da requisição.
// * </p>
// *
// * @author Paulo André Carminati
// */
//@Configuration
//public class InternationalizationConfig {
//
//    /**
//     * Bean responsável por determinar o {@link Locale} atual do usuário com base no cabeçalho "Accept-Language".
//     * O idioma padrão é português do Brasil ("pt-BR").
//     *
//     * @return LocaleResolver configurado para aceitar o idioma do header HTTP.
//     */
//    @Bean
//    public LocaleResolver localeResolver() {
//        AcceptHeaderLocaleResolver resolver = new AcceptHeaderLocaleResolver();
//        resolver.setDefaultLocale(new Locale("pt", "BR"));
//        return resolver;
//    }
//
//    /**
//     * Bean responsável por carregar e fornecer as mensagens de internacionalização da aplicação.
//     * Busca arquivos messages.properties, messages_en.properties, etc, localizados no classpath.
//     *
//     * @return MessageSource configurado com o basename "messages" e codificação UTF-8.
//     */
//    @Bean
//    public MessageSource messageSource() {
//        ReloadableResourceBundleMessageSource messageSource = new ReloadableResourceBundleMessageSource();
//        messageSource.setBasename("classpath:messages");
//        messageSource.setDefaultEncoding("UTF-8");
//        return messageSource;
//    }
//}
