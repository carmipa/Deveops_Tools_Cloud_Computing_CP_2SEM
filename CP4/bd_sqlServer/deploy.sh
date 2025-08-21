# deploy.sh (Azure ACR + ACI com SQL Server em contêiner e aplicação do schema.sql)

# Rode em bash (Windows com WSL/Git Bash, ou Cloud Shell). Faça chmod +x deploy.sh && ./deploy.sh.
# Ele cria RG, ACR, Storage (Azure Files), VNET/Subnet, ACI do SQL (com persistência), importa a imagem do SQL para o ACR, sobe seu app (ACI) e aplica o schema.sql dentro do banco appdb.

#!/usr/bin/env bash
set -euo pipefail

# ====== VARIÁVEIS ======
RG="${RG:-rg-app-sql}"
LOC="${LOC:-brazilsouth}"
ACR_NAME="${ACR_NAME:-acrpaulo$RANDOM}"     # tem que ser único
STG="${STG:-stgpaulo$RANDOM}"
SHARE="${SHARE:-sqlshare}"
VNET="${VNET:-vnet-paulo}"
SUBNET="${SUBNET:-subnet-containers}"
VNET_PREFIX="${VNET_PREFIX:-10.10.0.0/16}"
SUBNET_PREFIX="${SUBNET_PREFIX:-10.10.1.0/24}"
ACI_SQL="${ACI_SQL:-aci-sql}"
ACI_APP="${ACI_APP:-aci-app}"
DNS_SQL_LABEL="${DNS_SQL_LABEL:-paulo-sql-$RANDOM}"  # público para teste; remova em produção
SA_PWD="${SA_PWD:-S3nh@Fort3!}"            # troque
MSSQL_PID="${MSSQL_PID:-Developer}"        # Developer/Express/Standard/EnterpriseCore
DB_NAME="${DB_NAME:-appdb}"
SQL_IMAGE_MCR="mcr.microsoft.com/mssql/server:2022-latest"
SQL_IMAGE_ACR="mssql:2022"                 # nome interno no ACR
APP_IMAGE="${APP_IMAGE:-$ACR_NAME.azurecr.io/seuapp:latest}"  # troque para sua imagem
SCHEMA_FILE="${SCHEMA_FILE:-schema.sql}"

# ====== CHECAGENS ======
command -v az >/dev/null || { echo "Azure CLI (az) não encontrado."; exit 1; }
[ -f "$SCHEMA_FILE" ] || { echo "Arquivo $SCHEMA_FILE não encontrado."; exit 1; }

# ====== GRUPO ======
az group create -n "$RG" -l "$LOC" >/dev/null

# ====== ACR ======
az acr create -g "$RG" -n "$ACR_NAME" --sku Basic >/dev/null
az acr login -n "$ACR_NAME" >/dev/null

# Importa imagem do SQL do MCR para dentro do seu ACR (evita pull externo no ACI privado)
az acr import -n "$ACR_NAME" --source "$SQL_IMAGE_MCR" --image "$SQL_IMAGE_ACR" >/dev/null

# ====== STORAGE (Azure Files) para persistência do SQL ======
az storage account create -g "$RG" -n "$STG" -l "$LOC" --sku Standard_LRS >/dev/null
SA_KEY=$(az storage account keys list -g "$RG" -n "$STG" --query "[0].value" -o tsv)
az storage share-rm create --resource-group "$RG" --storage-account "$STG" --name "$SHARE" --access-tier Hot >/dev/null

# ====== REDE ======
az network vnet create -g "$RG" -n "$VNET" --address-prefix "$VNET_PREFIX" \
  --subnet-name "$SUBNET" --subnet-prefix "$SUBNET_PREFIX" >/dev/null
SUBNET_ID=$(az network vnet subnet show -g "$RG" --vnet-name "$VNET" -n "$SUBNET" --query id -o tsv)

# ====== ACI: SQL Server (usando imagem no ACR) ======
az container create -g "$RG" -n "$ACI_SQL" \
  --image "$ACR_NAME.azurecr.io/$SQL_IMAGE_ACR" \
  --dns-name-label "$DNS_SQL_LABEL" \
  --ports 1433 \
  --registry-login-server "$ACR_NAME.azurecr.io" \
  --environment-variables ACCEPT_EULA=Y MSSQL_PID="$MSSQL_PID" \
  --secure-environment-variables SA_PASSWORD="$SA_PWD" \
  --ip-address Public \
  --cpu 2 --memory 4 \
  --subnet "$SUBNET_ID" \
  --azure-file-volume-account-name "$STG" \
  --azure-file-volume-account-key "$SA_KEY" \
  --azure-file-volume-share-name "$SHARE" \
  --azure-file-volume-mount-path /var/opt/mssql >/dev/null

SQL_FQDN=$(az container show -g "$RG" -n "$ACI_SQL" --query 'ipAddress.fqdn' -o tsv)
echo "SQL ACI FQDN: $SQL_FQDN"

# ====== CRIA DB E APLICA SCHEMA ======
# aguarda SQL iniciar
echo "Aguardando SQL iniciar..."
sleep 20

# cria DB
az container exec -g "$RG" -n "$ACI_SQL" --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P '$SA_PWD' -Q 'IF DB_ID(''$DB_NAME'') IS NULL CREATE DATABASE [$DB_NAME];'"

# copia schema.sql para o container
az container exec -g "$RG" -n "$ACI_SQL" --exec-command "/bin/bash -lc 'cat > /tmp/schema.sql'" < "$SCHEMA_FILE"

# aplica DDL
az container exec -g "$RG" -n "$ACI_SQL" --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -d '$DB_NAME' -U sa -P '$SA_PWD' -i /tmp/schema.sql"

# ====== ACI: APP (puxando do ACR com identidade gerenciada) ======
az container create -g "$RG" -n "$ACI_APP" \
  --image "$APP_IMAGE" \
  --assign-identity \
  --registry-login-server "$ACR_NAME.azurecr.io" \
  --cpu 1 --memory 2 \
  --subnet "$SUBNET_ID" \
  --restart-policy OnFailure \
  --environment-variables \
    SPRING_DATASOURCE_URL="jdbc:sqlserver://$SQL_FQDN:1433;databaseName=$DB_NAME;encrypt=false" \
    SPRING_DATASOURCE_USERNAME="sa" \
    SPRING_DATASOURCE_PASSWORD="$SA_PWD" \
    SPRING_JPA_HIBERNATE_DDL_AUTO="none" \
    SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT="org.hibernate.dialect.SQLServerDialect" >/dev/null

APP_IDENTITY=$(az container show -g "$RG" -n "$ACI_APP" --query identity.principalId -o tsv)
az role assignment create --assignee "$APP_IDENTITY" --role AcrPull --scope "$(az acr show -n "$ACR_NAME" --query id -o tsv)" >/dev/null

echo "Deploy concluído."
echo "Conecte no SQL: Server=$SQL_FQDN,1433; DB=$DB_NAME; User=sa"
