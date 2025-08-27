# 🎯 CP4 2025 - 2º SEMESTRE - "ACR-ACI-BD_Server"

**Integrantes do CP:**  
   - **Amanda Mesquita Cirino Da Silva** - RM559177 
   - **Journey Tiago Lopes Ferreira** - RM556071 
   - **Paulo André Carminati** - RM557881

# link do video - explição: https://youtu.be/NZcLLW7RUss

**Repositório no GitHub:** [CP4 Mobile](https://github.com/carmipa/Deveops_Tools_Cloud_Computing_CP_2SEM)

## 🔹 Modelo do Banco (ACR + ACI + Docker)

![Modelo Banco ACR ACI Docker](https://github.com/carmipa/Deveops_Tools_Cloud_Computing_CP_2SEM/blob/main/CP4/modelo_bd_ACR_ACI_docker.jpg?raw=true)

---

# 🚀 DevOps Tools Cloud Computing – CP4

Este projeto implementa um **backend Java Spring Boot** conectado a um **banco SQL Server** em contêineres no **Azure Container Instances (ACI)**.  
Além do deploy em nuvem, também inclui exportação de informações do ambiente em **JSON** para auditoria e versionamento.

---

## 📑 Índice
1. [Arquitetura do Projeto](#arquitetura-do-projeto)
2. [Tecnologias Utilizadas](#tecnologias-utilizadas)
3. [Passos Realizados](#passos-realizados)
   - [1. Criação do Banco de Dados no ACI](#1-criação-do-banco-de-dados-no-aci)
   - [2. Criação do Backend Java Spring Boot](#2-criação-do-backend-java-spring-boot)
   - [3. Build da Imagem e Push no ACR](#3-build-da-imagem-e-push-no-acr)
   - [4. Deploy no Azure Container Instances](#4-deploy-no-azure-container-instances)
   - [5. Exposição do Swagger UI](#5-exposição-do-swagger-ui)
   - [6. Exportação de Snapshots JSON](#6-exportação-de-snapshots-json)
4. [Como Rodar Localmente](#como-rodar-localmente)
5. [Como Acessar o Swagger](#como-acessar-o-swagger)
6. [Exportando o Ambiente para JSON](#exportando-o-ambiente-para-json)
7. [Próximos Passos](#próximos-passos)

---

## 🏗 Arquitetura do Projeto

```mermaid
flowchart TD
    subgraph Local
        IDE[Visual Studio / IntelliJ]
        Docker[Docker Build]
    end

    subgraph Azure
        ACR[Azure Container Registry]
        ACI-DB[ACI - SQL Server]
        ACI-API[ACI - Spring Boot API]
    end

    IDE --> Docker --> ACR
    ACR --> ACI-API
    ACI-DB <---> ACI-API
    User[Usuário via Browser] --> SwaggerUI[Swagger UI] --> ACI-API
```

### 🖼 Arquitetura Simplificada
- **Usuário** acessa o **Swagger UI** → hospedado no **ACI**
- O **backend (Spring Boot)** acessa o **SQL Server (também em ACI)**
- As imagens são versionadas e armazenadas no **ACR (Azure Container Registry)**

---

## ⚙️ Tecnologias Utilizadas

- **Java 21 + Spring Boot 3.5**
- **Hibernate + JPA**
- **Swagger / OpenAPI**
- **SQL Server 2022**
- **Azure Container Instances (ACI)**
- **Azure Container Registry (ACR)**
- **PowerShell + Azure CLI**

---

## 📌 Passos Realizados

### 1. Criação do Banco de Dados no ACI
```powershell
az container create -g rg-app-sql -n aci-sql `
  --image mcr.microsoft.com/mssql/server:2022-latest `
  --cpu 2 --memory 4 --ports 1433 `
  --ip-address Public `
  --dns-name-label sql-820805929 `
  --environment-variables `
     ACCEPT_EULA=Y `
     SA_PASSWORD="S3nh@Fort3!"
```

### 2. Criação do Backend Java Spring Boot
- Projeto `Spring Initializr` com:
  - Spring Web
  - Spring Data JPA
  - SQL Server Driver
  - Springdoc OpenAPI

---

### 3. Build da Imagem e Push no ACR
```powershell
docker build -t iniciacao:latest .
az acr login -n carmipaacr1548021574
docker tag iniciacao:latest carmipaacr1548021574.azurecr.io/iniciacao:latest
docker push carmipaacr1548021574.azurecr.io/iniciacao:latest
```

---

### 4. Deploy no Azure Container Instances
```powershell
az container create -g rg-app-sql -n aci-app `
  --os-type Linux `
  --image carmipaacr1548021574.azurecr.io/iniciacao:latest `
  --cpu 1 --memory 2 `
  --ip-address Public `
  --ports 80 `
  --environment-variables `
    SERVER_PORT=80 `
    SPRING_PROFILES_ACTIVE=sqlserver `
    SPRING_DATASOURCE_URL="jdbc:sqlserver://sql-820805929.brazilsouth.azurecontainer.io:1433;databaseName=appdb;encrypt=false" `
    SPRING_DATASOURCE_USERNAME=sa `
    SPRING_DATASOURCE_PASSWORD="S3nh@Fort3!"
```

---

### 5. Exposição do Swagger UI
Após o deploy, acessar via:

```
http://<FQDN>/swagger-ui/index.html
```

Exemplo:
```
http://iniciacao-1545124180.brazilsouth.azurecontainer.io/swagger-ui/index.html
```

---

### 6. Exportação de Snapshots JSON
Um script PowerShell foi criado para salvar informações do ambiente:

- `project-snapshot.json` → Detalhes do container (env, logs, Swagger)
- `rg-export.json` → Template ARM completo do Resource Group
- `subscription-resources.json` → Inventário de todos os recursos da subscription

---

## 💻 Como Rodar Localmente
```powershell
# Clonar repositório
git clone https://github.com/SEU_USUARIO/SEU_REPO.git
cd SEU_REPO

# Rodar backend local
mvn spring-boot:run
```

Swagger local:
```
http://localhost:8080/swagger-ui/index.html
```

---

## 🌐 Como Acessar o Swagger
- Local: `http://localhost:8080/swagger-ui/index.html`
- Nuvem (exemplo):  
  `http://iniciacao-1545124180.brazilsouth.azurecontainer.io/swagger-ui/index.html`

---

## 📤 Exportando o Ambiente para JSON
Executar:

```powershell
D:\export-snapshot.ps1
```

Saída em:
- `D:\project-snapshot.json`
- `D:
g-export.json`
- `D:\subscription-resources.json`

---

## 🔮 Próximos Passos
- Implementar **CI/CD** (GitHub Actions ou Azure DevOps Pipelines)
- Monitoramento com **Azure Monitor / Log Analytics**
- Deploy em **AKS (Azure Kubernetes Service)** para maior escalabilidade

