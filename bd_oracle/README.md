
# 🛢️ **VestJá – Esquema Oracle DB**  
![Oracle 21c](https://img.shields.io/badge/Oracle_DB-21c-F80000?logo=oracle&style=for-the-badge)
![SQL](https://img.shields.io/badge/SQL-DDL-blue?style=for-the-badge)
![Status](https://img.shields.io/badge/status-Estável-brightgreen?style=for-the-badge)

> Versão **1.0** · _16/06/2025_  
> Este documento descreve **minuciosamente** o modelo lógico e físico do banco de dados **VestJá**, incluindo tabelas, chaves, restrições, sequências, gatilhos e a relação **N : N** entre *CLIENTES* e *PRODUTOS*.

---

## 📑 Índice
1. [Visão Geral](#1-visão-geral)
2. [Modelo Lógico](#2-modelo-lógico)
3. [Modelo Relacional](#3-modelo-relacional)
4. [Tabelas e Colunas](#4-tabelas-e-colunas)
5. [Chaves & Restrições](#5-chaves--restrições)
6. [Sequências & Gatilhos](#6-sequências--gatilhos)
7. [Relacionamento N:N](#7-relacionamento-nn)
8. [Consultas de Exemplo](#8-consultas-de-exemplo)
9. [Boas Práticas de Escalabilidade](#9-boas-práticas-de-escalabilidade)
10. [Licença](#10-licença)

---

## 1. Visão Geral
O schema foi gerado a partir do **Oracle SQL Developer Data Modeler** (v 23.1) e destina‑se a suportar múltiplos cadastros de clientes e produtos, permitindo combinações livres em diferentes localidades graças a uma tabela de junção dedicada.  
Dados binários de imagem são armazenados como **BLOB**, garantindo flexibilidade para fotos de alta resolução. fileciteturn2file0

---

## 2. Modelo Lógico
A figura abaixo (extraída de *Logical.pdf*) exibe uma visão conceitual simplificada:

```
CLIENTES            CLIENTES_PRODUTOS            PRODUTOS
# id                <comp> clientes_id          # id_produtos
  nome                     produtos_id            nome
  imagens                                          tipo
                                                    imagens
``` fileciteturn2file2

* **Entidades:** `CLIENTES`, `PRODUTOS`  
* **Associação:** `CLIENTES_PRODUTOS` (sem atributos próprios, apenas PK composta)

---

## 3. Modelo Relacional
No nível físico, cada entidade torna‑se uma tabela e são adicionadas *constraints* explícitas (PK, FK). O diagrama a seguir – proveniente de *Relational_1.pdf* – ilustra índices primários e estrangeiros. fileciteturn2file1

<details>
<summary>Principais pontos do modelo relacional</summary>

| Tabela | PK | Campos Not‑Null | FK / Observações |
| ------ | -- | --------------- | ---------------- |
| **CLIENTES** | `id` | `nome`, `imagem` | — |
| **PRODUTOS** | `id_produtos` | `nome`, `tipo`, `imagem` | — |
| **CLIENTES_PRODUTOS** | `(clientes_id, produtos_id_produtos)` | ambos | FK → CLIENTES / PRODUTOS |
</details>

---

## 4. Tabelas e Colunas
```sql
CREATE TABLE clientes (
  id      NUMBER         NOT NULL,
  nome    VARCHAR2(150)  NOT NULL,
  imagem  BLOB           NOT NULL,
  CONSTRAINT clientes_pk PRIMARY KEY (id)
);

CREATE TABLE produtos (
  id_produtos NUMBER        NOT NULL,
  nome        VARCHAR2(100) NOT NULL,
  tipo        VARCHAR2(100) NOT NULL,
  imagem      BLOB          NOT NULL,
  CONSTRAINT produtos_pk PRIMARY KEY (id_produtos)
);

CREATE TABLE clientes_produtos (
  clientes_id          NUMBER NOT NULL,
  produtos_id_produtos NUMBER NOT NULL,
  CONSTRAINT clientes_produtos_pk PRIMARY KEY (clientes_id, produtos_id_produtos)
);
``` fileciteturn2file0

---

## 5. Chaves & Restrições
* **PKs:**  
  * `CLIENTES(id)` e `PRODUTOS(id_produtos)` utilizam **Sequências + Triggers** para auto‑numeração.  
* **FKs:**  
  * `CLIENTES_PRODUTOS.clientes_id` → `CLIENTES.id` (`ON DELETE CASCADE`).  
  * `CLIENTES_PRODUTOS.produtos_id_produtos` → `PRODUTOS.id_produtos` (`ON DELETE CASCADE`).  
* **Integridade Referencial** garante que um produto não seja associado a um cliente inexistente.

---

## 6. Sequências & Gatilhos
```sql
CREATE SEQUENCE clientes_id_seq START WITH 1 NOCACHE ORDER;
CREATE OR REPLACE TRIGGER clientes_id_trg
BEFORE INSERT ON clientes
FOR EACH ROW
WHEN (NEW.id IS NULL)
BEGIN
  :NEW.id := clientes_id_seq.NEXTVAL;
END;
/
``` fileciteturn2file0

* A mesma lógica aplica‑se a `produtos_id_produtos_seq` + `produtos_id_produtos_trg`.  
* **Vantagem:** geração de IDs é controlada no banco – útil em ambientes com múltiplas aplicações concorrentes.

---

## 7. Relacionamento N:N
A junção `CLIENTES_PRODUTOS` viabiliza que:

* **Um cliente** possua **diversos produtos** (ex.: wishlist).  
* **Um produto** esteja associado a **vários clientes** (ex.: item compartilhado em lojas distintas).  

> Isso suporta cenários multi‑tenant, onde diferentes filiais registram os **mesmos itens** para bases de clientes locais, mantendo unicidade global do produto.

Diagrama cardinalidade:

```
CLIENTES 1───∞ CLIENTES_PRODUTOS ∞───1 PRODUTOS
```

---

## 8. Consultas de Exemplo
```sql
-- 1. Relacionar cliente 10 a produto 42
INSERT INTO clientes_produtos VALUES (10, 42);

-- 2. Recuperar todos os produtos de um cliente
SELECT p.*
  FROM produtos p
  JOIN clientes_produtos cp ON cp.produtos_id_produtos = p.id_produtos
 WHERE cp.clientes_id = :clienteId;

-- 3. Contar quantos clientes possuem cada produto
SELECT p.nome, COUNT(*) AS qtd_clientes
  FROM produtos p
  JOIN clientes_produtos cp ON cp.produtos_id_produtos = p.id_produtos
 GROUP BY p.nome;
```

---

## 9. Boas Práticas de Escalabilidade
1. **Partition Key futura:** `CLIENTES_PRODUTOS` pode receber coluna `local_id` caso queira particionar por filial.  
2. **Indexação adicional:** índices bitmap em `clientes_id` e `produtos_id_produtos` aceleram analytics.  
3. **Armazenamento de Imagens externo:** para grande volume, considere mover BLOBs para **Oracle SecureFiles** ou serviços de objetos (S3) e salvar apenas URL.

---

## 10. Licença
MIT – consulte `LICENSE`.

---

> _“Um modelo de dados limpo é a espinha dorsal de uma aplicação estável.”_
