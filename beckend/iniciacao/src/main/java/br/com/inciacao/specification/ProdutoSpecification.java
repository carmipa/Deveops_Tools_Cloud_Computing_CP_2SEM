package br.com.inciacao.specification;

import br.com.inciacao.model.Produto;
import org.springframework.data.jpa.domain.Specification;

/**
 * Specifications dinâmicas para a entidade Produto.
 *
 * Permite filtros flexíveis por nome (contendo) e id exato.
 *
 * @author Paulo André Carminati
 */
public class ProdutoSpecification {

    /**
     * Filtro por nome contendo (case insensitive).
     *
     * @param nome trecho do nome (pode ser nulo ou vazio)
     * @return Specification para uso em consultas dinâmicas
     */
    public static Specification<Produto> nomeContendoIgnoreCase(String nome) {
        return (root, query, cb) -> {
            if (nome == null || nome.trim().isEmpty()) {
                return cb.conjunction();
            }
            String pattern = "%" + nome.trim().toLowerCase() + "%";
            return cb.like(cb.lower(root.get("nome")), pattern);
        };
    }

    /**
     * Filtro por id exato.
     *
     * @param id valor do id (pode ser nulo)
     * @return Specification para uso em consultas dinâmicas
     */
    public static Specification<Produto> idEquals(Long id) {
        return (root, query, cb) -> {
            if (id == null) {
                return cb.conjunction();
            }
            return cb.equal(root.get("idProduto"), id);
        };
    }
}
