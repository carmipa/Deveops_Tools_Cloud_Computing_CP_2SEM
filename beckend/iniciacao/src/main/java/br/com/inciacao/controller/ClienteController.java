package br.com.inciacao.controller;

import br.com.inciacao.dto.request.ClienteRequestDTO;
import br.com.inciacao.dto.response.ClienteResponseDTO;
import br.com.inciacao.service.ClienteService;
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
 * Controller REST para o gerenciamento de Clientes.
 * <p>
 * Fornece endpoints para operações de CRUD (Criar, Ler, Atualizar, Deletar)
 * e para a recuperação de imagens de clientes.
 * </p>
 * @author Paulo André Carminati
 */
@RestController
@RequestMapping("/api/clientes")
@Tag(name = "Clientes", description = "Endpoints para o gerenciamento de clientes")
public class ClienteController {

    @Autowired
    private ClienteService clienteService;

    /**
     * Retorna a imagem de um cliente como um fluxo de bytes.
     * Este endpoint é projetado para ser usado diretamente em tags <img> no frontend.
     *
     * @param id O ID do cliente cuja imagem será retornada.
     * @return ResponseEntity contendo os bytes da imagem (image/jpeg).
     */
    @Operation(summary = "Buscar imagem de um cliente", description = "Retorna os dados binários da imagem de um cliente específico, pronta para ser exibida em uma tag <img>.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Imagem retornada com sucesso"),
            @ApiResponse(responseCode = "404", description = "Cliente ou sua imagem não encontrados")
    })
    @GetMapping(value = "/{id}/imagem", produces = MediaType.IMAGE_JPEG_VALUE)
    public ResponseEntity<byte[]> getImagem(@PathVariable Long id) {
        byte[] imagem = clienteService.getImagemCliente(id);
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG).body(imagem);
    }

    /**
     * Cria um novo cliente no sistema.
     * Recebe os dados do cliente no corpo da requisição e retorna o cliente recém-criado com status 201.
     *
     * @param dto O DTO contendo os dados do novo cliente (nome e imagem).
     * @return ResponseEntity com o DTO de resposta do cliente e status CREATED.
     */
    @Operation(summary = "Criar um novo cliente", description = "Este endpoint cria um novo cliente com os dados fornecidos.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "201", description = "Cliente criado com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos fornecidos na requisição")
    })
    @PostMapping
    public ResponseEntity<ClienteResponseDTO> criar(@Valid @RequestBody ClienteRequestDTO dto) {
        ClienteResponseDTO response = clienteService.criarCliente(dto);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    /**
     * Atualiza os dados de um cliente existente.
     *
     * @param id O ID do cliente a ser atualizado.
     * @param dto O DTO com os novos dados para o cliente.
     * @return ResponseEntity com o DTO de resposta do cliente atualizado.
     */
    @Operation(summary = "Atualizar um cliente existente", description = "Este endpoint atualiza os dados de um cliente existente com base no seu ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Cliente atualizado com sucesso"),
            @ApiResponse(responseCode = "400", description = "Dados inválidos fornecidos na requisição"),
            @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    @PutMapping("/{id}")
    public ResponseEntity<ClienteResponseDTO> atualizar(@PathVariable Long id, @Valid @RequestBody ClienteRequestDTO dto) {
        ClienteResponseDTO response = clienteService.atualizarCliente(id, dto);
        return ResponseEntity.ok(response);
    }

    /**
     * Remove um cliente do sistema com base no seu ID.
     * Retorna um status 204 No Content em caso de sucesso.
     *
     * @param id O ID do cliente a ser removido.
     * @return ResponseEntity sem corpo e com status NO_CONTENT.
     */
    @Operation(summary = "Remover um cliente", description = "Este endpoint remove um cliente do sistema com base no seu ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "204", description = "Cliente removido com sucesso"),
            @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        clienteService.remover(id);
        return ResponseEntity.noContent().build();
    }

    /**
     * Busca e retorna um cliente específico pelo seu ID.
     *
     * @param id O ID do cliente a ser buscado.
     * @return ResponseEntity com o DTO de resposta do cliente encontrado.
     */
    @Operation(summary = "Buscar um cliente por ID", description = "Este endpoint retorna os detalhes de um cliente específico.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Cliente encontrado com sucesso"),
            @ApiResponse(responseCode = "404", description = "Cliente não encontrado")
    })
    @GetMapping("/{id}")
    public ResponseEntity<ClienteResponseDTO> buscarPorId(@PathVariable Long id) {
        ClienteResponseDTO response = clienteService.buscarPorId(id);
        return ResponseEntity.ok(response);
    }

    /**
     * Lista clientes de forma paginada, com filtros opcionais.
     * Permite filtrar por nome (parcial, case-insensitive) e por ID (exato).
     *
     * @param nome O nome (ou parte do nome) para filtrar os clientes (opcional).
     * @param id O ID exato para filtrar um cliente específico (opcional).
     * @param pageable Objeto contendo as informações de paginação (página, tamanho, ordenação).
     * @return ResponseEntity com uma página (Page) de DTOs de resposta dos clientes.
     */
    @Operation(summary = "Listar todos os clientes com paginação", description = "Este endpoint retorna uma lista paginada de clientes, com a possibilidade de filtrar por nome e ID.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Lista de clientes retornada com sucesso")
    })
    @GetMapping
    public ResponseEntity<Page<ClienteResponseDTO>> buscar(
            @RequestParam(required = false) String nome,
            @RequestParam(required = false) Long id,
            Pageable pageable) {
        Page<ClienteResponseDTO> page = clienteService.buscar(nome, id, pageable);
        return ResponseEntity.ok(page);
    }
}