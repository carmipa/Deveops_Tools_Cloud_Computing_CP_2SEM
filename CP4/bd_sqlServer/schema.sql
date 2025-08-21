/* ====================== PREP ====================== */
IF SCHEMA_ID(N'app') IS NULL EXEC('CREATE SCHEMA app;');
GO

/* dropar em ordem correta para reexecução */
IF OBJECT_ID(N'app.clientes_produtos', N'U') IS NOT NULL DROP TABLE app.clientes_produtos;
IF OBJECT_ID(N'app.produtos', N'U') IS NOT NULL DROP TABLE app.produtos;
IF OBJECT_ID(N'app.clientes', N'U') IS NOT NULL DROP TABLE app.clientes;

IF OBJECT_ID(N'app.cliente_id_seq', N'SO') IS NOT NULL DROP SEQUENCE app.cliente_id_seq;
IF OBJECT_ID(N'app.produto_id_produtos_seq', N'SO') IS NOT NULL DROP SEQUENCE app.produto_id_produtos_seq;
GO

/* ====================== SEQUENCES ====================== */
/* Mantém compatibilidade com @SequenceGenerator do seu Java */
CREATE SEQUENCE app.cliente_id_seq
    START WITH 1
    INCREMENT BY 1
    NO CACHE;
GO

CREATE SEQUENCE app.produto_id_produtos_seq
    START WITH 1
    INCREMENT BY 1
    NO CACHE;
GO

/* ====================== TABELAS ====================== */
CREATE TABLE app.clientes (
    id     BIGINT          NOT NULL,
    nome   NVARCHAR(150)   NOT NULL,
    imagem VARBINARY(MAX)  NOT NULL,
    CONSTRAINT clientes_pk PRIMARY KEY (id)
);
GO

CREATE TABLE app.produtos (
    id_produtos BIGINT         NOT NULL,
    nome        NVARCHAR(100)  NOT NULL,
    tipo        NVARCHAR(100)  NOT NULL,
    imagem      VARBINARY(MAX) NOT NULL,
    CONSTRAINT produtos_pk PRIMARY KEY (id_produtos)
);
GO

/* Tabela de junção Many-to-Many com CASCADE para limpar vínculos automaticamente */
CREATE TABLE app.clientes_produtos (
    clientes_id          BIGINT NOT NULL,
    produtos_id_produtos BIGINT NOT NULL,
    CONSTRAINT clientes_produtos_pk PRIMARY KEY (clientes_id, produtos_id_produtos),
    CONSTRAINT clientes_produtos_clientes_fk FOREIGN KEY (clientes_id)
        REFERENCES app.clientes (id) ON DELETE CASCADE,
    CONSTRAINT clientes_produtos_produtos_fk FOREIGN KEY (produtos_id_produtos)
        REFERENCES app.produtos (id_produtos) ON DELETE CASCADE
);
GO

/* ====================== DEFAULTS QUE O HIBERNATE GERARÁ VIA SEQUENCE ====================== */
/* Observação: o Hibernate com GenerationType.SEQUENCE fará NEXT VALUE FOR ....
   Se quiser permitir inserts manuais sem informar o ID, você pode ativar defaults: */
-- ALTER TABLE app.clientes  ADD CONSTRAINT DF_clientes_id
--     DEFAULT (NEXT VALUE FOR app.cliente_id_seq) FOR id;
-- ALTER TABLE app.produtos  ADD CONSTRAINT DF_produtos_id
--     DEFAULT (NEXT VALUE FOR app.produto_id_produtos_seq) FOR id_produtos;
GO

/* ====================== ÍNDICES AUXILIARES ====================== */
CREATE INDEX IX_clientes_produtos_clientes ON app.clientes_produtos (clientes_id);
CREATE INDEX IX_clientes_produtos_produtos ON app.clientes_produtos (produtos_id_produtos);
GO
