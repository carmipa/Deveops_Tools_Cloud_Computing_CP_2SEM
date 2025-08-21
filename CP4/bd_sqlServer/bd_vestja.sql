/* ====================== LIMPEZA PARA REEXECUÇÃO ====================== */
IF OBJECT_ID(N'dbo.clientes_produtos', N'U') IS NOT NULL DROP TABLE dbo.clientes_produtos;
IF OBJECT_ID(N'dbo.produtos', N'U') IS NOT NULL DROP TABLE dbo.produtos;
IF OBJECT_ID(N'dbo.clientes', N'U') IS NOT NULL DROP TABLE dbo.clientes;

IF OBJECT_ID(N'dbo.cliente_id_seq', N'SO') IS NOT NULL DROP SEQUENCE dbo.cliente_id_seq;
IF OBJECT_ID(N'dbo.produto_id_produtos_seq', N'SO') IS NOT NULL DROP SEQUENCE dbo.produto_id_produtos_seq;
GO

/* ====================== SEQUENCES (nomes que o Java espera) ====================== */
/* Cliente.java usa:
   @SequenceGenerator(name="cliente_id_generator", sequenceName="cliente_id_seq", allocationSize=1)
*/
CREATE SEQUENCE dbo.cliente_id_seq
    START WITH 1
    INCREMENT BY 1
    NO CACHE;
GO

/* Produto.java usa:
   @SequenceGenerator(name="produto_id_generator", sequenceName="produto_id_produtos_seq", allocationSize=1)
*/
CREATE SEQUENCE dbo.produto_id_produtos_seq
    START WITH 1
    INCREMENT BY 1
    NO CACHE;
GO

/* ====================== TABELAS ====================== */
CREATE TABLE dbo.clientes (
    id     BIGINT        NOT NULL,
    nome   NVARCHAR(150) NOT NULL,
    imagem VARBINARY(MAX) NOT NULL,
    CONSTRAINT clientes_pk PRIMARY KEY (id)
);
GO

CREATE TABLE dbo.produtos (
    id_produtos BIGINT        NOT NULL,
    nome        NVARCHAR(100) NOT NULL,
    tipo        NVARCHAR(100) NOT NULL,
    imagem      VARBINARY(MAX) NOT NULL,
    CONSTRAINT produtos_pk PRIMARY KEY (id_produtos)
);
GO

/* Tabela de junção do @ManyToMany conforme mapeado nas entidades */
CREATE TABLE dbo.clientes_produtos (
    clientes_id          BIGINT NOT NULL,
    produtos_id_produtos BIGINT NOT NULL,
    CONSTRAINT clientes_produtos_pk PRIMARY KEY (clientes_id, produtos_id_produtos),
    CONSTRAINT clientes_produtos_clientes_fk FOREIGN KEY (clientes_id)
        REFERENCES dbo.clientes (id),
    CONSTRAINT clientes_produtos_produtos_fk FOREIGN KEY (produtos_id_produtos)
        REFERENCES dbo.produtos (id_produtos)
);
GO

/* ====================== ÍNDICES ÚTEIS (opcional, mas recomendado) ====================== */
CREATE INDEX IX_clientes_produtos_clientes ON dbo.clientes_produtos (clientes_id);
CREATE INDEX IX_clientes_produtos_produtos ON dbo.clientes_produtos (produtos_id_produtos);
GO
