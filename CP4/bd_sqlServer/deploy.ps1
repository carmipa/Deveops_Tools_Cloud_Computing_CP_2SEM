<# 
Compatível com PowerShell 7+ e 5.1.
Provisiona: RG, ACR, Storage (Azure Files), VNET/Subnet, ACI do SQL (com persistência),
aplica schema.sql no DB appdb, e cria ACI da aplicação apontando para imagem no ACR.
#>

param(
  [string]$RG        = ${env:RG}        ? ${env:RG}        : "rg-app-sql",
  [string]$LOC       = ${env:LOC}       ? ${env:LOC}       : "brazilsouth",
  [string]$ACR_NAME  = ${env:ACR_NAME}  ? ${env:ACR_NAME}  : ("acr" + (Get-Random)),
  [string]$APP_IMAGE = ${env:APP_IMAGE} ? ${env:APP_IMAGE} : "$($ACR_NAME).azurecr.io/iniciacao:latest",
  [string]$SCHEMA    = "schema.sql",                 # deve estar na MESMA pasta do script
  [string]$DB_NAME   = "appdb",
  [string]$SA_PWD    = (${env:SA_PWD} ? ${env:SA_PWD} : "S3nh@Fort3!"),
  [string]$MSSQL_PID = "Developer",                  # Developer/Express/Standard/EnterpriseCore
  [string]$VNET      = "vnet-paulo",
  [string]$SUBNET    = "subnet-containers",
  [string]$VNET_PREFIX = "10.10.0.0/16",
  [string]$SUBNET_PREFIX = "10.10.1.0/24",
  [string]$ACI_SQL   = "aci-sql",
  [string]$ACI_APP   = "aci-app"
)

function Die($msg) { Write-Error $msg; exit 1 }

# --- pré-checagens ---
if (-not (Get-Command az -ErrorAction SilentlyContinue)) { Die "Azure CLI (az) não encontrado." }
if (-not (Test-Path -LiteralPath $SCHEMA)) { Die "Arquivo '$SCHEMA' não encontrado na pasta do script." }

# --- grupo ---
az group create -n $RG -l $LOC 1>$null

# --- ACR ---
az acr create -g $RG -n $ACR_NAME --sku Basic 1>$null
az acr login -n $ACR_NAME 1>$null

# Importa imagem do SQL para o ACR (evita pull externo)
$SQL_IMAGE_MCR = "mcr.microsoft.com/mssql/server:2022-latest"
$SQL_IMAGE_ACR = "mssql:2022"
az acr import -n $ACR_NAME --source $SQL_IMAGE_MCR --image $SQL_IMAGE_ACR 1>$null

# --- Storage (Azure Files) para persistência do SQL ---
$STG = ("stg" + (Get-Random))
$SHARE = "sqlshare"
az storage account create -g $RG -n $STG -l $LOC --sku Standard_LRS 1>$null
$SA_KEY = az storage account keys list -g $RG -n $STG --query "[0].value" -o tsv
az storage share-rm create --resource-group $RG --storage-account $STG --name $SHARE --access-tier Hot 1>$null

# --- Rede ---
az network vnet create -g $RG -n $VNET --address-prefix $VNET_PREFIX `
  --subnet-name $SUBNET --subnet-prefix $SUBNET_PREFIX 1>$null
$SUBNET_ID = az network vnet subnet show -g $RG --vnet-name $VNET -n $SUBNET --query id -o tsv

# --- ACI: SQL ---
$DNS_SQL_LABEL = ("sql-" + (Get-Random))
az container create -g $RG -n $ACI_SQL `
  --image "$ACR_NAME.azurecr.io/$SQL_IMAGE_ACR" `
  --dns-name-label $DNS_SQL_LABEL `
  --ports 1433 `
  --registry-login-server "$ACR_NAME.azurecr.io" `
  --environment-variables ACCEPT_EULA=Y MSSQL_PID=$MSSQL_PID `
  --secure-environment-variables SA_PASSWORD=$SA_PWD `
  --ip-address Public `
  --cpu 2 --memory 4 `
  --subnet $SUBNET_ID `
  --azure-file-volume-account-name $STG `
  --azure-file-volume-account-key $SA_KEY `
  --azure-file-volume-share-name $SHARE `
  --azure-file-volume-mount-path /var/opt/mssql 1>$null

$SQL_FQDN = az container show -g $RG -n $ACI_SQL --query "ipAddress.fqdn" -o tsv
Write-Host "SQL ACI FQDN: $SQL_FQDN"

Write-Host "Aguardando SQL iniciar..."
Start-Sleep -Seconds 20

# cria DB
az container exec -g $RG -n $ACI_SQL --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P '$SA_PWD' -Q 'IF DB_ID(''$DB_NAME'') IS NULL CREATE DATABASE [$DB_NAME];'" | Out-Null

# copia schema.sql para o container
$schemaContent = Get-Content -LiteralPath $SCHEMA -Raw
# usando here-string para evitar problemas de encoding
$escaped = $schemaContent -replace "`r?`n","`n"
$cmd = @"
bash -lc 'cat > /tmp/schema.sql <<''SQL''
$escaped
SQL
'
"@
az container exec -g $RG -n $ACI_SQL --exec-command $cmd | Out-Null

# aplica DDL (schema app + sequences + tabelas compatíveis com SEQUENCE) :contentReference[oaicite:0]{index=0}
az container exec -g $RG -n $ACI_SQL --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -d '$DB_NAME' -U sa -P '$SA_PWD' -i /tmp/schema.sql" | Out-Null

# --- ACI: APP ---
# Observação: se a imagem ainda não existir no ACR, a criação pode falhar; faça o push e recrie depois.
az container create -g $RG -n $ACI_APP `
  --image $APP_IMAGE `
  --assign-identity `
  --registry-login-server "$ACR_NAME.azurecr.io" `
  --cpu 1 --memory 2 `
  --subnet $SUBNET_ID `
  --restart-policy OnFailure `
  --environment-variables `
    SPRING_DATASOURCE_URL="jdbc:sqlserver://$SQL_FQDN:1433;databaseName=$DB_NAME;encrypt=false" `
    SPRING_DATASOURCE_USERNAME="sa" `
    SPRING_DATASOURCE_PASSWORD="$SA_PWD" `
    SPRING_JPA_HIBERNATE_DDL_AUTO="none" `
    SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT="org.hibernate.dialect.SQLServerDialect" `
    SPRING_PROFILES_ACTIVE="sqlserver" | Out-Null

Write-Host ""
Write-Host "Deploy concluído."
Write-Host "Conexão SQL: Server=$SQL_FQDN,1433  DB=$DB_NAME  User=sa"
Write-Host "Se a app falhar por falta da imagem no ACR, faça o push e recrie a ACI da app."
