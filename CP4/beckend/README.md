# ☕ **VestJá – Backend (Java / Spring Boot)**  
![Status](https://img.shields.io/badge/status-Em%20Desenvolvimento-yellow?style=for-the-badge) Versão **1.0** · _16/06/2025_

<!-- BADGES -->
![Java 21](https://img.shields.io/badge/Java-21-orange?logo=java&style=for-the-badge)
![Spring Boot 3.5](https://img.shields.io/badge/Spring_Boot-3.5-6DB33F?logo=springboot&style=for-the-badge)
![Hibernate ORM](https://img.shields.io/badge/Hibernate-ORM-blue?logo=hibernate&style=for-the-badge)
![Oracle DB 21c](https://img.shields.io/badge/Oracle_DB-21c-F80000?logo=oracle&style=for-the-badge)
![OpenAPI Swagger](https://img.shields.io/badge/Swagger-UI-85EA2D?logo=swagger&style=for-the-badge)
![Caffeine Cache](https://img.shields.io/badge/Caffeine-Cache-green?style=for-the-badge)
![JUnit 5](https://img.shields.io/badge/JUnit-5-25A162?logo=junit5&style=for-the-badge)
![Maven](https://img.shields.io/badge/Maven-3.x-C71A36?logo=apachemaven&style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&style=for-the-badge)

> **VestJá API** — Serviço **REST** completo para gerenciamento de clientes, produtos e provador virtual.  
> Apresenta arquitetura em camadas, documentação automática, internacionalização, cache e filtros dinâmicos com **Specifications**.

---

## 📜 Sumário
1. [Visão Geral](#1-visão-geral)
2. [Diagrama de Componentes](#2-diagrama-de-componentes)
3. [Fluxo HTTP](#3-fluxo-http)
4. [Pacotes e Classes](#4-pacotes-e-classes)
5. [Camadas Internas](#5-camadas-internas)
6. [Modelo ER](#6-modelo-er)
7. [Endpoints REST](#7-endpoints-rest)
8. [Detalhes de Configuração](#8-detalhes-de-configuração)
9. [Exceções & I18N](#9-exceções--i18n)
10. [Logs & Observabilidade](#10-logs--observabilidade)
11. [Testes Automatizados](#11-testes-automatizados)
12. [Execução Local](#12-execução-local)
13. [Deploy com Docker](#13-deploy-com-docker)
14. [Roadmap](#14-roadmap)
15. [Licença](#15-licença)

---

## 1. Visão Geral
* **Objetivo:** fornecer um backend estável para operações de **CRUD** de Clientes/Produtos, armazenamento de imagens BLOB, geração de documentação e integração com o frontend **Next.js**.  
* **Paradigmas:** Clean Architecture (entrada → caso de uso → gateway), DDD-lite, Specification pattern para filtros.  
* **Pontos‑chave**  
  * DTOs isolam as fronteiras.  
  * Camada Service centraliza regras e cache.  
  * Entidades ricas com anotações JPA.  
  * Swagger serve como contrato vivo para o front‑end.

---

## 2. Diagrama de Componentes
```mermaid
graph TD
  subgraph API
    C1[ClienteController]
    C2[ProdutoController]
  end
  subgraph Serviço
    S1[ClienteService]
    S2[ProdutoService]
  end
  subgraph Repositório
    R1[ClienteRepository]
    R2[ProdutoRepository]
  end
  subgraph Infra
    DB[(Oracle DB)]
    Cache[(Caffeine)]
  end
  C1 -->|DTO| S1 -->|Entity| R1 --> DB
  C2 --> S2 --> R2 --> DB
  S1 --> Cache
  S2 --> Cache
```

---

## 3. Fluxo HTTP
```mermaid
sequenceDiagram
 participant FE as Front‑end
 participant CTL as ClienteController
 participant SV as ClienteService
 participant MAP as ClienteMapper
 participant REP as ClienteRepository
 participant DB  as OracleDB
 FE->>CTL: POST /api/clientes
 CTL->>SV: criarCliente(dto)
 SV->>MAP: dto → entity
 MAP-->>SV: Cliente
 SV->>REP: save(cliente)
 REP->>DB: INSERT
 DB-->>REP: PK
 REP-->>SV: Cliente
 SV-->>CTL: ClienteResponseDTO
 CTL-->>FE: 201 Created
```

---

## 4. Pacotes e Classes
A análise do código (24 arquivos) revelou a seguinte estrutura:

| Pacote | Classe / Tipo | Métodos Públicos (signatures) | Função |  
| ------ | ------------- | ----------------------------- | ------ |
| `br.com.inciacao` | **IniciacaoApplication** (class) | main | — |
| `br.com.inciacao.config` | **CorsConfig** (class) | corsConfigurer, addCorsMappings | — |
| `br.com.inciacao.config` | **InternationalizationConfig** (class) | localeResolver, messageSource | — |
| `br.com.inciacao.config` | **OpenApiConfig** (class) | customOpenAPI | — |
| `br.com.inciacao.config` | **SwaggerBrowserLauncher** (class) | launchSwaggerUI | — |
| `br.com.inciacao.controller` | **ClienteController** (class) | getImagem, criar, atualizar, remover, buscarPorId | — |
| `br.com.inciacao.controller` | **ProdutoController** (class) | getImagem, criar, atualizar, remover, buscarPorId | — |
| `br.com.inciacao.dto.request` | **ClienteRequestDTO** (record) | — | — |
| `br.com.inciacao.dto.request` | **ProdutoRequestDTO** (record) | — | — |
| `br.com.inciacao.dto.response` | **ClienteResponseDTO** (record) | — | — |
| `br.com.inciacao.dto.response` | **ProdutoResponseDTO** (record) | — | — |
| `br.com.inciacao.exception` | **GlobalExceptionHandler** (class) | — | — |
| `br.com.inciacao.exception` | **ResourceNotFoundException** (class) | — | — |
| `br.com.inciacao.filter` | **RequestLoggingFilter** (class) | — | — |
| `br.com.inciacao.mapper` | **ClienteMapper** (class) | toResponseDTO, toEntity | — |
| `br.com.inciacao.mapper` | **ProdutoMapper** (class) | toResponseDTO, toEntity | — |
| `br.com.inciacao.model` | **Cliente** (class) | getIdCliente, setIdCliente, getNome, setNome, getImagem... | — |
| `br.com.inciacao.model` | **Produto** (class) | getIdProduto, setIdProduto, getNome, setNome, getTipo... | — |
| `br.com.inciacao.repository` | **ClienteRepository** (interface) | — | — |
| `br.com.inciacao.repository` | **ProdutoRepository** (interface) | — | — |
| `br.com.inciacao.service` | **ClienteService** (class) | criarCliente, atualizarCliente, remover, buscarPorId, getImagemCliente... | — |
| `br.com.inciacao.service` | **ProdutoService** (class) | criarProduto, atualizarProduto, remover, buscarPorId, getImagemProduto... | — |
| `br.com.inciacao.specification` | **ClienteSpecification** (class) | nomeContendoIgnoreCase, idEquals | — |
| `br.com.inciacao.specification` | **ProdutoSpecification** (class) | nomeContendoIgnoreCase, idEquals | — |

> *Métodos omissos são privados ou protegidos. Consulte o código‑fonte para detalhes.*

---

## 5. Camadas Internas
### 5.1 Controllers
* `ClienteController` e `ProdutoController` são anotados com `@RestController` + `@RequestMapping("/api/...")`.
* Utilizam `Pageable` ‑> resposta `Page<T>` (Spring Data).

### 5.2 Services
* Contêm **regras de negócio**: validações adicionais, construção de URL da imagem, verificação de circularidade N:N.
* Cache (`@Cacheable("clientes")`) pronto para ser ativado em endpoints de leitura pesada.

### 5.3 Repositories
* Extendem `JpaRepository<Entidade, Long>` e `JpaSpecificationExecutor<Entidade>` — acesso a consultas paginadas e filtradas.

### 5.4 Specifications
* Permitem filtrar por `nome`, `tipo`, `id` usando `Predicate` dinâmico (`CriteriaBuilder`).

---

## 6. Modelo ER
```mermaid
erDiagram
  CLIENTES ||--o{ CLIENTES_PRODUTOS : possui
  PRODUTOS ||--o{ CLIENTES_PRODUTOS : pertence
```

Campos de imagem são definidos como `@Lob byte[] imagem` → Oracle **BLOB**.

---

## 7. Endpoints REST
<details><summary><b>Cliente</b></summary>

| Método | URI | Descrição | Query Params |
| ------ | --- | --------- | ------------ |
| `GET` | `/api/clientes` | Lista | `page,size,sort,nome` |
| `GET` | `/api/clientes/{id}` | Detalhe | — |
| `POST` | `/api/clientes` | Criar | — |
| `PUT` | `/api/clientes/{id}` | Atualizar | — |
| `DELETE` | `/api/clientes/{id}` | Remover | — |
| `GET` | `/api/clientes/{id}/imagem` | JPEG | — |
</details>

Mesma estrutura para **/api/produtos**.

---

## 8. Detalhes de Configuração
* **CORS:** libera origin configurada via `application.properties` (`cors.allowed-origins`).  
* **OpenAPI:** `OpenApiConfig.customOpenAPI()` define metadata + `SecurityScheme` (JWT futura).  
* **LocaleResolver:** retorna `pt_BR` por padrão.

---

## 9. Exceções & I18N
`GlobalExceptionHandler` converte exceções em `ApiError` JSON:
```json
{
  "timestamp": "2025-06-16T14:22:01Z",
  "status": 404,
  "error": "Resource Not Found",
  "message": "Cliente id=99 não encontrado",
  "path": "/api/clientes/99"
}
```
Mensagens estão em `messages_*.properties`.

---

## 10. Logs & Observabilidade
* `RequestLoggingFilter` produz:  
  `[2025-06-16 14:20:10] POST /api/clientes 201 36ms`  
* Pode ser estendido para adicionar **MDC** (`X‑Request‑Id`).

---

## 11. Testes Automatizados
* **JUnit 5 / Mockito** em `service` e `controller` (mockMvc).  
* **Testcontainers‑Oracle** planejado para integração fim‑a‑fim.  

---

## 12. Execução Local
```bash
git clone https://github.com/fiap-vestja/backend.git
cd backend
./mvnw spring-boot:run
# Swagger UI → http://localhost:8080/swagger-ui.html
```

---

## 13. Deploy com Docker
```bash
docker compose up --build -d
```
`docker-compose.yml` inclui Oracle XE + serviço API.

---

## 14. Roadmap
- [ ] Autenticação JWT  
- [ ] Testes de integração Testcontainers  
- [ ] Upload para Amazon S3 (imagens)  
- [ ] GraphQL layer experimental  

---

## 15. Licença
MIT — veja `LICENSE`.


---
## 📦 Listagem de Pacotes e Classes Detalhada
### `br.com.inciacao`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **IniciacaoApplication** | class | — |
| **IniciacaoApplicationTests** | class | — |

### `br.com.inciacao.config`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **CorsConfig** | class | corsConfigurer, addCorsMappings |
| **InternationalizationConfig** | class | localeResolver, messageSource |
| **OpenApiConfig** | class | customOpenAPI |
| **SwaggerBrowserLauncher** | class | launchSwaggerUI |

### `br.com.inciacao.controller`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteController** | class | getImagem, criar, atualizar, remover, buscarPorId, buscar |
| **ProdutoController** | class | getImagem, criar, atualizar, remover, buscarPorId, buscar |

### `br.com.inciacao.dto.request`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteRequestDTO** | record | — |
| **ProdutoRequestDTO** | record | — |

### `br.com.inciacao.dto.response`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteResponseDTO** | record | — |
| **ProdutoResponseDTO** | record | — |

### `br.com.inciacao.exception`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **GlobalExceptionHandler** | class | GlobalExceptionHandler |
| **ResourceNotFoundException** | class | ResourceNotFoundException, ResourceNotFoundException |

### `br.com.inciacao.filter`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **RequestLoggingFilter** | class | doFilter |

### `br.com.inciacao.mapper`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteMapper** | class | — |
| **ProdutoMapper** | class | — |

### `br.com.inciacao.model`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **Cliente** | class | Cliente, Cliente, getIdCliente, setIdCliente, getNome, setNome, getImagem, setImagem, … |
| **Produto** | class | Produto, Produto, getIdProduto, setIdProduto, getNome, setNome, getTipo, setTipo, … |

### `br.com.inciacao.repository`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteRepository** | interface | — |
| **ProdutoRepository** | interface | — |

### `br.com.inciacao.service`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteService** | class | criarCliente, atualizarCliente, remover, buscarPorId, getImagemCliente, buscar |
| **ProdutoService** | class | criarProduto, atualizarProduto, remover, buscarPorId, getImagemProduto, buscar |

### `br.com.inciacao.specification`

| Classe | Tipo | Métodos Públicos |
| ------ | ---- | ---------------- |
| **ClienteSpecification** | class | — |
| **ProdutoSpecification** | class | — |


---
*Arquivo gerado automaticamente a partir do conteúdo das classes Java em 16/06/2025.*