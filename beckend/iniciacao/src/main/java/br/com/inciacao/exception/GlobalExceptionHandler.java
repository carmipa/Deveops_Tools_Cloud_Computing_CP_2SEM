package br.com.inciacao.exception;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.MessageSource;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.context.i18n.LocaleContextHolder;

import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/**
 * Handler global de exceções para a API REST.
 * <p>
 * Captura e trata exceções lançadas nos controllers, retornando respostas padronizadas e internacionalizadas
 * conforme o idioma da requisição. Lida com erros de recurso não encontrado, validação de campos e erros genéricos.
 * </p>
 *
 * @author Paulo André Carminati
 */
@RestControllerAdvice // 1. Reativámos o handler de exceções!
public class GlobalExceptionHandler {

    // 2. Usaremos injeção por construtor, que é uma prática mais robusta.
    // O campo agora é 'final' para garantir que é inicializado.
    private final MessageSource messageSource;

    /**
     * Construtor para injeção de dependências.
     * O Spring irá automaticamente fornecer a instância do MessageSource aqui.
     *
     * @param messageSource o serviço de internacionalização de mensagens.
     */
    @Autowired
    public GlobalExceptionHandler(MessageSource messageSource) {
        this.messageSource = messageSource;
    }

    /**
     * Trata exceções do tipo {@link ResourceNotFoundException} e retorna status 404.
     *
     * @param ex      a exceção lançada
     * @param request contexto da requisição
     * @return resposta padronizada contendo o código de status, mensagem de erro e detalhe
     */
    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<?> handleResourceNotFound(ResourceNotFoundException ex, WebRequest request) {
        Locale locale = LocaleContextHolder.getLocale();
        String errorMsg = messageSource.getMessage("error.notfound", null, locale);
        Map<String, Object> body = new HashMap<>();
        body.put("status", HttpStatus.NOT_FOUND.value());
        body.put("error", errorMsg);
        body.put("message", ex.getMessage());
        return new ResponseEntity<>(body, HttpStatus.NOT_FOUND);
    }

    /**
     * Trata exceções de validação de campos (Bean Validation) e retorna status 400.
     *
     * @param ex exceção lançada durante a validação de parâmetros anotados com {@code @Valid}
     * @return mapa de campos e mensagens de erro de validação
     */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<?> handleValidationException(MethodArgumentNotValidException ex) {
        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );
        return ResponseEntity.badRequest().body(errors);
    }

    /**
     * Trata qualquer outra exceção não capturada especificamente e retorna status 500.
     *
     * @param ex      exceção genérica
     * @param request contexto da requisição
     * @return resposta padronizada contendo o código de status, mensagem de erro e detalhe
     */
    @ExceptionHandler(Exception.class)
    public ResponseEntity<?> handleOtherExceptions(Exception ex, WebRequest request) {
        Locale locale = LocaleContextHolder.getLocale();
        String errorMsg = messageSource.getMessage("error.server", null, locale);
        Map<String, Object> body = new HashMap<>();
        body.put("status", HttpStatus.INTERNAL_SERVER_ERROR.value());
        body.put("error", errorMsg);
        body.put("message", ex.getMessage());
        return new ResponseEntity<>(body, HttpStatus.INTERNAL_SERVER_ERROR);
    }
}