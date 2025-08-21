package br.com.inciacao.repository;

import br.com.inciacao.model.Cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import java.util.List;

/**
 * Repositório de acesso a dados para a entidade {@link Cliente}.
 * <p>
 * Herda as operações básicas de CRUD do {@link JpaRepository} e oferece suporte a consultas dinâmicas
 * utilizando {@link JpaSpecificationExecutor}. Também possui método customizado para busca por nome parcial.
 * </p>
 *
 * <ul>
 *   <li><b>CRUD completo</b> (save, findById, delete, etc.)</li>
 *   <li><b>Consultas dinâmicas</b> (Specifications)</li>
 *   <li><b>Busca por nome</b> (case insensitive, contendo)</li>
 * </ul>
 *
 * @author Paulo André Carminati
 */
public interface ClienteRepository extends JpaRepository<Cliente, Long>, JpaSpecificationExecutor<Cliente> {

    /**
     * Busca todos os clientes cujo nome contenha o texto informado (ignorando maiúsculas/minúsculas).
     *
     * @param nome trecho do nome a ser buscado
     * @return lista de clientes que correspondem ao critério
     */
    List<Cliente> findByNomeContainingIgnoreCase(String nome);
}
