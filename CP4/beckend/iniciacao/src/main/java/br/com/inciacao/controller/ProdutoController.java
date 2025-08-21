package br.com.inciacao.controller;

import br.com.inciacao.dto.request.ProdutoRequestDTO;
import br.com.inciacao.dto.response.ProdutoResponseDTO;
import br.com.inciacao.service.ProdutoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Controller REST para o gerenciamento de Produtos.
 * <p>
 * Fornece endpoints para operações de CRUD (Criar, Ler, Atualizar, Deletar)
 * e para a recuperação de imagens de produtos.
 * </p>
 * @author Paulo André Carminati
 */
@RestController
@RequestMapping("/api/produtos")
@Tag(name = "Produtos", description = "Endpoints para o gerenciamento de produtos")
public class ProdutoController {

    @Autowired
    private ProdutoService produtoService;

    /**
     * Retorna a imagem de um produto como um fluxo de bytes.
     * Este endpoint é projetado para ser usado diretamente em tags <img> no frontend.
     *
     * @param id O ID do produto cuja imagem será retornada.
     * @return ResponseEntity contendo os bytes da imagem (image/jpeg).
     */
    @Operation(summary = "Buscar imagem de um produto", description = "Retorna os dados binários da imagem de um produto específico.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Imagem retornada com sucesso"),
            @ApiResponse(responseCode = "404", description = "Produto ou imagem não encontrados")
    })
    @GetMapping(value = "/{id}/imagem", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<byte[]> getImagem(@PathVariable Long id) {
        byte[] imagem = produtoService.getImagemProduto(id);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(imagem);
    }

    /**
     * Cria um novo produto no sistema.
     *
     * @param dto O DTO contendo os dados do novo produto (nome, tipo e imagem).
     * @return ResponseEntity com o DTO de resposta do produto e status CREATED.
     */
    @Operation(summary = "Criar um novo produto", description = "Este endpoint cria um novo produto com os dados fornecidos.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Produto criado com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos fornecidos na requisição")
    })
    @PostMapping
    public ResponseEntity<ProdutoResponseDTO> criar(@Valid @RequestBody ProdutoRequestDTO dto) {
        ProdutoResponseDTO response = produtoService.criarProduto(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Atualiza os dados de um produto existente.
     *
     * @param id O ID do produto a ser atualizado.
     * @param dto O DTO com os novos dados para o produto.
     * @return ResponseEntity com o DTO de resposta do produto atualizado.
     */
    @Operation(summary = "Atualizar um produto existente", description = "Este endpoint atualiza os dados de um produto existente com base no seu ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Produto atualizado com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos fornecidos na requisição"),
            @ApiResponse(responseCode = "404", description = "Produto não encontrado")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ProdutoResponseDTO> atualizar(@PathVariable Long id, @Valid @RequestBody ProdutoRequestDTO dto) {
        ProdutoResponseDTO response = produtoService.atualizarProduto(id, dto);
        return ResponseEntity.ok(response);
    }

    /**
     * Remove um produto do sistema com base no seu ID.
     *
     * @param id O ID do produto a ser removido.
     * @return ResponseEntity sem corpo e com status NO_CONTENT.
     */
    @Operation(summary = "Remover um produto", description = "Este endpoint remove um produto do sistema com base no seu ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Produto removido com sucesso"),
            @ApiResponse(responseCode = "404", description = "Produto não encontrado")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        produtoService.remover(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Busca e retorna um produto específico pelo seu ID.
     *
     * @param id O ID do produto a ser buscado.
     * @return ResponseEntity com o DTO de resposta do produto encontrado.
     */
    @Operation(summary = "Buscar um produto por ID", description = "Este endpoint retorna os detalhes de um produto específico.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Produto encontrado com sucesso"),
            @ApiResponse(responseCode = "404", description = "Produto não encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ProdutoResponseDTO> buscarPorId(@PathVariable Long id) {
        ProdutoResponseDTO response = produtoService.buscarPorId(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Lista produtos de forma paginada, com filtros opcionais.
     *
     * @param nome O nome (ou parte do nome) para filtrar os produtos (opcional).
     * @param id O ID exato para filtrar um produto específico (opcional).
     * @param pageable Objeto contendo as informações de paginação.
     * @return ResponseEntity com uma página (Page) de DTOs de resposta dos produtos.
     */
    @Operation(summary = "Listar todos os produtos com paginação", description = "Este endpoint retorna uma lista paginada de produtos, com a possibilidade de filtrar por nome e ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de produtos retornada com sucesso")
    })
    @GetMapping
    public ResponseEntity<Page<ProdutoResponseDTO>> buscar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) Long id,
            Pageable pageable) {
        Page<ProdutoResponseDTO> page = produtoService.buscar(nome, id, pageable);
        return ResponseEntity.ok(page);
    }
}