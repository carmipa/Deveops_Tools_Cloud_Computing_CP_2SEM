package br.com.inciacao.exception;

/**
 * Exceção de domínio para indicar que um recurso não foi encontrado no sistema.
 * <p>
 * Pode ser utilizada em serviços ou controllers para sinalizar ausência de um cliente, produto,
 * ou qualquer outro recurso solicitado. É normalmente capturada pelo {@link br.com.inciacao.exception.GlobalExceptionHandler}
 * para retornar status HTTP 404 e mensagem amigável.
 * </p>
 *
 * @author Paulo André Carminati
 */
public class ResourceNotFoundException extends RuntimeException {
    /**
     * Cria a exceção informando a mensagem de erro.
     *
     * @param message mensagem de erro detalhada
     */
    public ResourceNotFoundException(String message) {
        super(message);
    }

    /**
     * Cria a exceção informando a mensagem de erro e a causa original.
     *
     * @param message mensagem de erro detalhada
     * @param cause   causa original da exceção
     */
    public ResourceNotFoundException(String message, Throwable cause) {
        super(message, cause);
    }
}
