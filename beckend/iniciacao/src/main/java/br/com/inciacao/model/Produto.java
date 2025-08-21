package br.com.inciacao.model;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/**
 * Entidade JPA que representa um Produto no sistema.
 * @author Paulo André Carminati
 */
@Entity
@Table(name = "PRODUTOS")
public class Produto {

    @Id
    @SequenceGenerator(
            name = "produto_id_generator",
            sequenceName = "produto_id_produtos_seq",
            allocationSize = 1
    )
    @GeneratedValue(
            strategy = GenerationType.SEQUENCE,
            generator = "produto_id_generator"
    )
    @Column(name = "id_produtos")
    private long idProduto;

    @Column(name = "nome", length = 100, nullable = false)
    private String nome;

    @Column(name = "tipo", length = 100, nullable = false)
    private String tipo;

    // --- ALTERADO AQUI ---
    // Renomeado de "imagens" para "imagem" para padronização
    @Lob
    @Column(name = "imagem", nullable = false)
    private byte[] imagem;

    @ManyToMany(mappedBy = "produtos")
    private Set<Cliente> clientes = new HashSet<>();

    public Produto() {}

    public Produto(long idProduto, String nome, String tipo, byte[] imagem) {
        this.idProduto = idProduto;
        this.nome = nome;
        this.tipo = tipo;
        this.imagem = imagem; // Alterado
    }

    public long getIdProduto() {
        return idProduto;
    }

    public void setIdProduto(long idProduto) {
        this.idProduto = idProduto;
    }

    public String getNome() {
        return nome;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public String getTipo() {
        return tipo;
    }

    public void setTipo(String tipo) {
        this.tipo = tipo;
    }

    // --- GETTER ALTERADO ---
    public byte[] getImagem() {
        return imagem;
    }

    // --- SETTER ALTERADO ---
    public void setImagem(byte[] imagem) {
        this.imagem = imagem;
    }

    public Set<Cliente> getClientes() {
        return clientes;
    }

    public void setClientes(Set<Cliente> clientes) {
        this.clientes = clientes;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Produto)) return false;
        Produto produto = (Produto) o;
        return idProduto == produto.idProduto;
    }

    @Override
    public int hashCode() {
        return Objects.hash(idProduto);
    }
}