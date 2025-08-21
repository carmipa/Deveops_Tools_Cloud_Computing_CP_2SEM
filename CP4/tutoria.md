1) Validação do DDL (SQL Server com SEQUENCE)

Sintaxe: ok para SQL Server 2012+ (recomendo 2019/2022).

Tipos: BIGINT, NVARCHAR, VARBINARY(MAX) — coerentes com long, String e @Lob byte[].

PK/UK/FK: chaves primárias e FKs consistentes; PK composta na tabela de junção confere.

Sequences: cliente_id_seq e produto_id_produtos_seq com START WITH 1 / INCREMENT BY 1 — compatível com Hibernate SEQUENCE e allocationSize=1.

Índices: criei índices auxiliares nos FKs (bom para JOIN Many-to-Many).

👉 Portanto, você não precisa alterar o Java: deixe @GeneratedValue(strategy = SEQUENCE) e os @SequenceGenerator com allocationSize=1. Só a URL/driver mudam.

2) Azure ACR + ACI (SQL Server em contêiner) — script “colar e rodar”

Pré-requisitos: az login, grupo de recursos desejado, e senha forte para o sa (mínimo 8 chars, com maiúscula/minúscula/número/símbolo). Este script cria:

ACR

Storage + File Share (para persistência dos dados do SQL)

VNET/Subnet para isolar os contêineres

ACI (SQL Server) montando o volume

ACI (seu app) com identidade gerenciada para “pull” no ACR

(Opcional) importa a imagem oficial do SQL Server para dentro do seu ACR

# ====== VARIÁVEIS (edite) ======
RG=rg-app-sql
LOC=brazilsouth
ACR_NAME=acrpaulo$RANDOM             # precisa ser único globalmente
STG=stgpaulo$RANDOM
SHARE=sqlshare
VNET=vnet-paulo
SUBNET=subnet-containers
SUBNET_PREFIX=10.10.1.0/24
VNET_PREFIX=10.10.0.0/16
ACI_SQL=aci-sql
ACI_APP=aci-app
DNS_SQL_LABEL=paulo-sql-$RANDOM      # se quiser acesso público (teste)
SA_PWD='S3nh@Fort3!'                 # troque
MSSQL_PID=Developer                  # Developer/Express/Standard/EnterpriseCore
DB_VOL_MNT=/var/opt/mssql            # caminho de dados no container linux
APP_IMAGE="$ACR_NAME.azurecr.io/seuapp:latest"    # sua imagem
SQL_IMAGE="mcr.microsoft.com/mssql/server:2022-latest"

# ====== GRUPO DE RECURSOS ======
az group create -n $RG -l $LOC

# ====== ACR ======
az acr create -g $RG -n $ACR_NAME --sku Basic
az acr login -n $ACR_NAME

# (Opcional) importar imagem do SQL Server do MCR para seu ACR
az acr import -n $ACR_NAME --source $SQL_IMAGE --image mssql:2022

# ====== STORAGE para persistência do SQL ======
az storage account create -g $RG -n $STG -l $LOC --sku Standard_LRS
SA_KEY=$(az storage account keys list -g $RG -n $STG --query "[0].value" -o tsv)
az storage share-rm create --resource-group $RG --storage-account $STG --name $SHARE --access-tier Hot

# ====== REDE (VNET/Subnet) ======
az network vnet create -g $RG -n $VNET --address-prefix $VNET_PREFIX \
  --subnet-name $SUBNET --subnet-prefix $SUBNET_PREFIX

SUBNET_ID=$(az network vnet subnet show -g $RG --vnet-name $VNET -n $SUBNET --query id -o tsv)

# ====== ACI: SQL Server ======
# Se quiser usar a imagem dentro do ACR, troque --image para "$ACR_NAME.azurecr.io/mssql:2022"
az container create -g $RG -n $ACI_SQL \
  --image $SQL_IMAGE \
  --dns-name-label $DNS_SQL_LABEL \
  --ports 1433 \
  --environment-variables ACCEPT_EULA=Y MSSQL_PID=$MSSQL_PID \
  --secure-environment-variables SA_PASSWORD="$SA_PWD" \
  --ip-address Public \
  --cpu 2 --memory 4 \
  --subnet $SUBNET_ID \
  --azure-file-volume-account-name $STG \
  --azure-file-volume-account-key "$SA_KEY" \
  --azure-file-volume-share-name $SHARE \
  --azure-file-volume-mount-path $DB_VOL_MNT

# Endereço público (para teste rápido):
SQL_FQDN=$(az container show -g $RG -n $ACI_SQL --query 'ipAddress.fqdn' -o tsv)
echo "FQDN do SQL: $SQL_FQDN  (porta 1433)"

# ====== Dar permissão para o ACI do APP puxar imagem do ACR ======
# Cria identidade gerenciada no ACI e concede 'AcrPull'
az container create -g $RG -n $ACI_APP \
  --image $APP_IMAGE \
  --assign-identity \
  --registry-login-server "$ACR_NAME.azurecr.io" \
  --cpu 1 --memory 2 \
  --subnet $SUBNET_ID \
  --restart-policy OnFailure \
  --environment-variables \
    SPRING_DATASOURCE_URL="jdbc:sqlserver://$SQL_FQDN:1433;databaseName=appdb;encrypt=false" \
    SPRING_DATASOURCE_USERNAME="sa" \
    SPRING_DATASOURCE_PASSWORD="$SA_PWD" \
    SPRING_JPA_HIBERNATE_DDL_AUTO="none" \
    SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT="org.hibernate.dialect.SQLServerDialect"

# Vincular a identidade do ACI ao ACR (AcrPull)
APP_IDENTITY=$(az container show -g $RG -n $ACI_APP --query identity.principalId -o tsv)
az role assignment create --assignee $APP_IDENTITY --role AcrPull --scope $(az acr show -n $ACR_NAME --query id -o tsv)

echo "Pronto. App apontado para: $SQL_FQDN (1433)."

Observações importantes

Persistência: montamos /var/opt/mssql num Azure File Share. Assim, o banco não se perde se o ACI reiniciar.

Segurança: em produção, prefira IP privado (VNET + Private DNS) e sem porta pública; use outro ACI/App/Ingress dentro da mesma VNET.

Performance: ACI é ótimo para simples e rápido; para cargas maiores, considere AKS ou Azure SQL Database (PaaS).

3) Aplicar o DDL e apontar o backend
3.1 Executar seu DDL dentro do contêiner SQL (via sqlcmd)

Crie um arquivo schema.sql local com o DDL que finalizei para você. Depois:

# Copiar arquivo para o ACI do SQL
az container exec -g $RG -n $ACI_SQL --exec-command "/bin/bash -lc 'cat > /tmp/schema.sql'" < schema.sql

# Rodar sqlcmd (instalado na imagem do SQL):
az container exec -g $RG -n $ACI_SQL --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P '$SA_PWD' -Q 'CREATE DATABASE appdb'"

az container exec -g $RG -n $ACI_SQL --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -d appdb -U sa -P '$SA_PWD' -i /tmp/schema.sql"

Se quiser validar com SELECTs:

az container exec -g $RG -n $ACI_SQL --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -d appdb -U sa -P '$SA_PWD' -Q 'SELECT COUNT(*) FROM dbo.clientes'"

3.2 Spring Boot (seu backend)

application.properties (exemplo coerente com o ACI):

spring.datasource.url=jdbc:sqlserver://REPLACE_FQDN:1433;databaseName=appdb;encrypt=false
spring.datasource.username=sa
spring.datasource.password=SENHA
spring.datasource.driver-class-name=com.microsoft.sqlserver.jdbc.SQLServerDriver

spring.jpa.properties.hibernate.dialect=org.hibernate.dialect.SQLServerDialect
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true

(BÔNUS) Quando considerar Azure SQL Database (PaaS) em vez de ACI

Backups, HA, patching e SLA gerenciados.

Menos DevOps: você não lida com sistema de arquivos, patches, PID etc.

Limite: Não há IDENTITY/SEQUENCE problema — tudo funciona igual em T-SQL.
Se o objetivo é simplicidade + SLA, o PaaS costuma valer a pena. Se você realmente precisa de instância (SQL Agent, configurações finas, extensões), aí o contêiner com SQL Server faz sentido.

Se quiser, eu já te devolvo um schema.sql único com o DDL final (o mesmo que validei) e um deploy.sh contendo o bloco az acima, para você só colar e rodar. Quer usar schema app no lugar de dbo ou ON DELETE CASCADE na tabela de junção? Digo exatamente onde mexer e já te mando a versão pronta.

