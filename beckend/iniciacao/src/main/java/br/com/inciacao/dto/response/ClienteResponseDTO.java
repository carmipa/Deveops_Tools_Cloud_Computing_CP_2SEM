// src/main/java/br/com/inciacao/dto/response/ClienteResponseDTO.java
package br.com.inciacao.dto.response;

import java.util.Set;

/**
 * DTO de saída (response) para representar um Cliente.
 * <p>
 * Contém ID, nome, URL da imagem e conjunto de produtos associados.
 * </p>
 *
 * @param id        identificador único do cliente.
 * @param nome      nome do cliente.
 * @param urlImagem URL para obter a imagem do cliente.
 * @param produtos  conjunto de {@link ProdutoResponseDTO} associados a este cliente.
 * @author Paulo André
 */
public record ClienteResponseDTO(
        Long id,
        String nome,
        String urlImagem,
        Set<ProdutoResponseDTO> produtos
) {}
