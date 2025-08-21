package br.com.inciacao.model;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/**
 * Entidade JPA que representa um Cliente no sistema.
 * <p>
 * Mapeada para a tabela "CLIENTES" no banco de dados.
 * Um cliente pode estar associado a múltiplos produtos (relacionamento muitos-para-muitos).
 * </p>
 *
 * @author Paulo André Carminati
 */
@Entity
@Table(name = "CLIENTES")
public class Cliente {

    /**
     * Identificador único do cliente (chave primária).
     */
    @Id
    @SequenceGenerator(
            name="cliente_id_generator",
            sequenceName = "cliente_id_seq",
            allocationSize = 1
    )
    @GeneratedValue(
            strategy = GenerationType.SEQUENCE,
            generator = "cliente_id_generator"
    )
    @Column(name = "id")
    private long idCliente;

    /**
     * Nome do cliente.
     */
    @Column(
            name = "nome",
            length = 150,
            nullable = false
    )
    private String nome;

    /**
     * Imagem do cliente armazenada como binário (BLOB).
     */
    @Lob
    @Column(
            name = "imagem",
            nullable = false
    )
    private byte[] imagem;

    /**
     * Conjunto de produtos associados a este cliente (relacionamento muitos-para-muitos).
     */
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "CLIENTES_PRODUTOS",
            joinColumns = @JoinColumn(name = "CLIENTES_id"),
            inverseJoinColumns = @JoinColumn(name = "PRODUTOS_id_produtos")
    )
    private Set<Produto> produtos = new HashSet<>();

    /**
     * Construtor padrão.
     */
    public Cliente() {}

    /**
     * Construtor completo.
     *
     * @param idCliente identificador do cliente
     * @param nome      nome do cliente
     * @param imagem    imagem do cliente (binário)
     */
    public Cliente(long idCliente, String nome, byte[] imagem) {
        this.idCliente = idCliente;
        this.nome = nome;
        this.imagem = imagem;
    }

    /**
     * Obtém o identificador do cliente.
     *
     * @return id do cliente
     */
    public long getIdCliente() {
        return idCliente;
    }

    /**
     * Define o identificador do cliente.
     *
     * @param idCliente id do cliente
     */
    public void setIdCliente(long idCliente) {
        this.idCliente = idCliente;
    }

    /**
     * Obtém o nome do cliente.
     *
     * @return nome do cliente
     */
    public String getNome() {
        return nome;
    }

    /**
     * Define o nome do cliente.
     *
     * @param nome nome do cliente
     */
    public void setNome(String nome) {
        this.nome = nome;
    }

    /**
     * Obtém a imagem do cliente.
     *
     * @return imagem em binário
     */
    public byte[] getImagem() {
        return imagem;
    }

    /**
     * Define a imagem do cliente.
     *
     * @param imagem imagem em binário
     */
    public void setImagem(byte[] imagem) {
        this.imagem = imagem;
    }

    /**
     * Obtém o conjunto de produtos associados ao cliente.
     *
     * @return conjunto de produtos
     */
    public Set<Produto> getProdutos() {
        return produtos;
    }

    /**
     * Define o conjunto de produtos associados ao cliente.
     *
     * @param produtos conjunto de produtos
     */
    public void setProdutos(Set<Produto> produtos) {
        this.produtos = produtos;
    }

    /**
     * Compara se dois clientes são iguais com base no id.
     *
     * @param o objeto a comparar
     * @return true se for igual, false caso contrário
     */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Cliente)) return false;
        Cliente cliente = (Cliente) o;
        return idCliente == cliente.idCliente;
    }

    /**
     * Retorna o hash code baseado no id do cliente.
     *
     * @return valor do hash
     */
    @Override
    public int hashCode() {
        return Objects.hash(idCliente);
    }
}
