// src/main/java/br/com/inciacao/dto/request/ProdutoRequestDTO.java
package br.com.inciacao.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

/**
 * DTO para receber dados de cadastro/atualização de um Produto.
 * <p>
 * Aplica validações Bean Validation para garantir integridade dos dados.
 * </p>
 *
 * @param nome   nome do produto; não pode ser nulo, vazio; entre 3 e 100 caracteres.
 * @param tipo   tipo do produto; não pode ser nulo, vazio; entre 3 e 100 caracteres.
 * @param imagem imagem do produto em binário; obrigatório.
 * @author Paulo André Carminati
 */
public record ProdutoRequestDTO(
        @NotBlank(message = "{produto.nome.notblank}")
        @Size(min = 3, max = 100, message = "{produto.nome.size}")
        String nome,

        @NotBlank(message = "{produto.tipo.notblank}")
        @Size(min = 3, max = 100, message = "{produto.tipo.size}")
        String tipo,

        @NotNull(message = "{produto.imagem.notnull}")
        byte[] imagem
) {}
