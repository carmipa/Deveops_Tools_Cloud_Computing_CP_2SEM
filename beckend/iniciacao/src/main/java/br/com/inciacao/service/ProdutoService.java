// src/main/java/br/com/inciacao/service/ProdutoService.java
package br.com.inciacao.service;

import br.com.inciacao.dto.request.ProdutoRequestDTO;
import br.com.inciacao.dto.response.ProdutoResponseDTO;
import br.com.inciacao.exception.ResourceNotFoundException;
import br.com.inciacao.mapper.ProdutoMapper;
import br.com.inciacao.model.Produto;
import br.com.inciacao.repository.ProdutoRepository;
import br.com.inciacao.specification.ProdutoSpecification;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/**
 * Serviço para operações de negócio sobre Produto.
 * @author Paulo André Carminati
 */
@Service
public class ProdutoService {

    @Autowired
    private ProdutoRepository produtoRepository;

    public ProdutoResponseDTO criarProduto(ProdutoRequestDTO dto) {
        // O Mapper já faz a conversão completa
        Produto produto = ProdutoMapper.toEntity(dto);
        Produto salvo = produtoRepository.save(produto);
        String baseUrl = getBaseUrl();
        return ProdutoMapper.toResponseDTO(salvo, baseUrl);
    }

    public ProdutoResponseDTO atualizarProduto(Long id, ProdutoRequestDTO dto) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado: " + id));
        produto.setNome(dto.nome());
        produto.setTipo(dto.tipo());

        if (dto.imagem() != null) {
            // --- ALTERADO AQUI ---
            produto.setImagem(dto.imagem());
        }

        Produto atualizado = produtoRepository.save(produto);
        String baseUrl = getBaseUrl();
        return ProdutoMapper.toResponseDTO(atualizado, baseUrl);
    }

    public void remover(Long id) {
        if (!produtoRepository.existsById(id)) {
            throw new ResourceNotFoundException("Produto não encontrado para remoção: " + id);
        }
        produtoRepository.deleteById(id);
    }

    public ProdutoResponseDTO buscarPorId(Long id) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado: " + id));
        String baseUrl = getBaseUrl();
        return ProdutoMapper.toResponseDTO(produto, baseUrl);
    }

    public byte[] getImagemProduto(Long id) {
        Produto produto = produtoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produto não encontrado: " + id));
        // --- ALTERADO AQUI ---
        if (produto.getImagem() == null) {
            throw new ResourceNotFoundException("Imagem não encontrada para o produto: " + id);
        }
        return produto.getImagem();
    }

    public Page<ProdutoResponseDTO> buscar(String nome, Long id, Pageable pageable) {
        Specification<Produto> spec = ProdutoSpecification.nomeContendoIgnoreCase(nome)
                .and(ProdutoSpecification.idEquals(id));

        String baseUrl = getBaseUrl();
        return produtoRepository.findAll(spec, pageable)
                .map(produto -> ProdutoMapper.toResponseDTO(produto, baseUrl));
    }

    private String getBaseUrl() {
        try {
            return ServletUriComponentsBuilder.fromCurrentContextPath().build().toUriString();
        } catch (Exception e) {
            return null;
        }
    }
}