// src/main/java/br/com/inciacao/service/ClienteService.java
package br.com.inciacao.service;

import br.com.inciacao.dto.request.ClienteRequestDTO;
import br.com.inciacao.dto.response.ClienteResponseDTO;
import br.com.inciacao.exception.ResourceNotFoundException;
import br.com.inciacao.mapper.ClienteMapper;
import br.com.inciacao.model.Cliente;
import br.com.inciacao.repository.ClienteRepository;
import br.com.inciacao.specification.ClienteSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Serviço para operações de negócio sobre Cliente.
 * Converte entre entidade e DTOs, e gera URLs de imagem.
 * @author Paulo André Carminati
 */
@Service
public class ClienteService {

    @Autowired
    private ClienteRepository clienteRepository;

    /**
     * Cria um novo cliente a partir dos dados recebidos.
     * @param dto dados de criação (nome и imagem)
     * @return DTO de resposta contendo os campos do cliente criado e URL da imagem
     */
    public ClienteResponseDTO criarCliente(ClienteRequestDTO dto) {
        Cliente cliente = ClienteMapper.toEntity(dto);
        Cliente salvo = clienteRepository.save(cliente);
        String baseUrl = getBaseUrl();
        return ClienteMapper.toResponseDTO(salvo, baseUrl);
    }

    /**
     * Atualiza um cliente existente.
     * @param id identificador do cliente
     * @param dto novos dados (nome e imagem)
     * @return DTO de resposta com dados atualizados
     * @throws ResourceNotFoundException se não existir cliente com o ID informado
     */
    public ClienteResponseDTO atualizarCliente(Long id, ClienteRequestDTO dto) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado: " + id));
        cliente.setNome(dto.nome());

        // Só atualiza a imagem se uma nova for enviada
        if (dto.imagem() != null) {
            cliente.setImagem(dto.imagem());
        }

        Cliente atualizado = clienteRepository.save(cliente);
        String baseUrl = getBaseUrl();
        return ClienteMapper.toResponseDTO(atualizado, baseUrl);
    }

    /**
     * Remove um cliente pelo id.
     * @param id identificador do cliente
     * @throws ResourceNotFoundException se não existir cliente com o ID informado
     */
    public void remover(Long id) {
        if (!clienteRepository.existsById(id)) {
            throw new ResourceNotFoundException("Cliente não encontrado para remoção: " + id);
        }
        clienteRepository.deleteById(id);
    }

    /**
     * Busca um cliente pelo id.
     * @param id identificador do cliente
     * @return DTO de resposta do cliente encontrado
     * @throws ResourceNotFoundException se não existir cliente com o ID informado
     */
    public ClienteResponseDTO buscarPorId(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado: " + id));
        String baseUrl = getBaseUrl();
        return ClienteMapper.toResponseDTO(cliente, baseUrl);
    }

    /**
     * Retorna os bytes da imagem de um cliente específico.
     * <p>
     * Este método busca o cliente pelo ID e, se encontrado, retorna o conteúdo binário
     * de sua imagem, que está armazenada no banco de dados.
     * </p>
     *
     * @param id o ID do cliente cuja imagem é solicitada.
     * @return um array de bytes contendo os dados da imagem.
     * @throws ResourceNotFoundException se o cliente ou a imagem não forem encontrados no banco de dados.
     */
    public byte[] getImagemCliente(Long id) {
        Cliente cliente = clienteRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Cliente não encontrado: " + id));
        if (cliente.getImagem() == null) {
            throw new ResourceNotFoundException("Imagem não encontrada para o cliente: " + id);
        }
        return cliente.getImagem();
    }

    /**
     * Busca dinâmica/paginada de clientes.
     * @param nome filtro de nome (opcional)
     * @param id filtro de id (opcional)
     * @param pageable parâmetros de paginação
     * @return Página de DTOs de resposta de clientes
     */
    public Page<ClienteResponseDTO> buscar(String nome, Long id, Pageable pageable) {
        Specification<Cliente> spec = ClienteSpecification.nomeContendoIgnoreCase(nome)
                .and(ClienteSpecification.idEquals(id));

        String baseUrl = getBaseUrl();
        return clienteRepository.findAll(spec, pageable)
                .map(cliente -> ClienteMapper.toResponseDTO(cliente, baseUrl));
    }

    /**
     * Gera a URL base do servidor a partir do contexto da requisição atual.
     * @return String contendo a URL base (ex: http://localhost:8080)
     */
    private String getBaseUrl() {
        try {
            return ServletUriComponentsBuilder.fromCurrentContextPath().build().toUriString();
        } catch (Exception e) {
            // Retorna um valor padrão ou nulo se não estiver em um contexto de requisição
            // (útil para testes unitários ou processos em background)
            return null;
        }
    }
}