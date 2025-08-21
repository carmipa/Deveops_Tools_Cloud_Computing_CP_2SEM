// src/main/java/br/com/inciacao/dto/response/ProdutoResponseDTO.java
package br.com.inciacao.dto.response;

import com.fasterxml.jackson.annotation.JsonIgnore;
import java.util.Set;

/**
 * DTO de saída (response) para representar um Produto.
 * <p>
 * Contém ID, nome, tipo, URL da imagem e ignora a lista de clientes
 * para quebrar o ciclo de serialização em relações many-to-many.
 * </p>
 *
 * @param id       identificador único do produto.
 * @param nome     nome do produto.
 * @param tipo     tipo/categoria do produto.
 * @param urlImagem URL para obter a imagem do produto.
 * @param clientes conjunto de {@link ClienteResponseDTO} associados a este produto. Ignorado no JSON.
 * @author Paulo
 */
public record ProdutoResponseDTO(
        Long id,
        String nome,
        String tipo,
        String urlImagem, // <-- Adicionamos este campo

        @JsonIgnore
        Set<ClienteResponseDTO> clientes
) {}