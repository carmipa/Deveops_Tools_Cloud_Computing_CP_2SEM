// src/main/java/br/com/inciacao/mapper/ClienteMapper.java
package br.com.inciacao.mapper;

import br.com.inciacao.dto.request.ClienteRequestDTO;
import br.com.inciacao.dto.response.ClienteResponseDTO;
import br.com.inciacao.dto.response.ProdutoResponseDTO;
import br.com.inciacao.model.Cliente;
import br.com.inciacao.model.Produto; // Import necessário

import java.util.Collections; // Import necessário
import java.util.Set;
import java.util.stream.Collectors;

public class ClienteMapper {

    public static ClienteResponseDTO toResponseDTO(Cliente cliente, String baseUrl) {
        String urlImagem = (baseUrl == null)
                ? null
                : baseUrl + "/api/clientes/" + cliente.getIdCliente() + "/imagem";

        // CORREÇÃO: Mapeia os produtos de forma "rasa" para evitar o loop
        Set<ProdutoResponseDTO> produtos = cliente.getProdutos() == null ? Collections.emptySet() :
                cliente.getProdutos().stream()
                        .map(produto -> toNestedProdutoDTO(produto, baseUrl))
                        .collect(Collectors.toSet());

        return new ClienteResponseDTO(
                cliente.getIdCliente(),
                cliente.getNome(),
                urlImagem,
                produtos
        );
    }

    public static Cliente toEntity(ClienteRequestDTO dto) {
        Cliente cliente = new Cliente();
        cliente.setNome(dto.nome());
        cliente.setImagem(dto.imagem());
        return cliente;
    }

    /**
     * Converte um Produto para um DTO aninhado (sem seus próprios relacionamentos)
     */
    private static ProdutoResponseDTO toNestedProdutoDTO(Produto produto, String baseUrl) {
        String urlImagemProduto = (baseUrl == null)
                ? null
                : baseUrl + "/api/produtos/" + produto.getIdProduto() + "/imagem";

        // Aqui está o truque: passamos um conjunto vazio para os clientes do produto
        return new ProdutoResponseDTO(
                produto.getIdProduto(),
                produto.getNome(),
                produto.getTipo(),
                urlImagemProduto,
                Collections.emptySet() // Quebra o ciclo aqui
        );
    }
}