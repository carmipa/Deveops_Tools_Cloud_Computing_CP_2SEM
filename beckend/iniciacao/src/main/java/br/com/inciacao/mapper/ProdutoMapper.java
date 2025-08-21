// src/main/java/br/com/inciacao/mapper/ProdutoMapper.java
package br.com.inciacao.mapper;

import br.com.inciacao.dto.request.ProdutoRequestDTO;
import br.com.inciacao.dto.response.ClienteResponseDTO;
import br.com.inciacao.dto.response.ProdutoResponseDTO;
import br.com.inciacao.model.Cliente;
import br.com.inciacao.model.Produto;

import java.util.Collections;
import java.util.Set;
import java.util.stream.Collectors;

public class ProdutoMapper {

    public static ProdutoResponseDTO toResponseDTO(Produto produto, String baseUrl) {
        String urlImagem = (baseUrl == null)
                ? null
                : baseUrl + "/api/produtos/" + produto.getIdProduto() + "/imagem";

        Set<ClienteResponseDTO> clientes = produto.getClientes() == null ? Collections.emptySet() :
                produto.getClientes().stream()
                        .map(cliente -> toNestedClienteDTO(cliente, baseUrl))
                        .collect(Collectors.toSet());

        return new ProdutoResponseDTO(
                produto.getIdProduto(),
                produto.getNome(),
                produto.getTipo(),
                urlImagem,
                clientes
        );
    }

    public static Produto toEntity(ProdutoRequestDTO dto) {
        Produto produto = new Produto();
        produto.setNome(dto.nome());
        produto.setTipo(dto.tipo());
        // --- ALTERADO AQUI ---
        // Chamando o novo método "setImagem" (singular)
        produto.setImagem(dto.imagem());
        return produto;
    }

    private static ClienteResponseDTO toNestedClienteDTO(Cliente cliente, String baseUrl) {
        String urlImagemCliente = (baseUrl == null)
                ? null
                : baseUrl + "/api/clientes/" + cliente.getIdCliente() + "/imagem";

        return new ClienteResponseDTO(
                cliente.getIdCliente(),
                cliente.getNome(),
                urlImagemCliente,
                Collections.emptySet()
        );
    }
}