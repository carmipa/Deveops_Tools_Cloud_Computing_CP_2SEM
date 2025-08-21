// src/main/java/br/com/inciacao/dto/request/ClienteRequestDTO.java
package br.com.inciacao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTO para receber dados de cadastro/atualização de um Cliente.
 * <p>
 * Aplica validações Bean Validation para garantir integridade dos dados.
 * </p>
 *
 * @param nome   nome do cliente; não pode ser nulo, vazio; entre 3 e 150 caracteres.
 * @param imagem imagem do cliente em binário; obrigatório.
 * @author Paulo André Carminati
 */
public record ClienteRequestDTO(
        @NotBlank(message = "{cliente.nome.notblank}")
        @Size(min = 3, max = 150, message = "{cliente.nome.size}")
        String nome,

        @NotNull(message = "{cliente.imagem.notnull}")
        byte[] imagem
) {}
