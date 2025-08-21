#Requires -Version 7
Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

param(
    [string]$RG = "rg-app-sql",
    [string]$Location = "brazilsouth",
    [string]$AcrName = ("acrpaulo{0}" -f (Get-Random -Minimum 10000 -Maximum 99999)),
    [string]$StorageName = ("stgpaulo{0}" -f (Get-Random -Minimum 10000 -Maximum 99999)),
    [string]$ShareName = "sqlshare",
    [string]$VnetName = "vnet-paulo",
    [string]$SubnetName = "subnet-containers",
    [string]$VnetPrefix = "10.10.0.0/16",
    [string]$SubnetPrefix = "10.10.1.0/24",
    [string]$AciSqlName = "aci-sql",
    [string]$AciAppName = "aci-app",
    [string]$SqlDnsLabel = ("paulo-sql-{0}" -f (Get-Random -Minimum 10000 -Maximum 99999)),  # público p/ teste
    [string]$SaPassword = "S3nh@Fort3!",     # troque para produção
    [string]$SqlEdition = "Developer",       # Developer/Express/Standard/EnterpriseCore
    [string]$DbName = "appdb",
    [string]$SchemaFile = "schema.sql",
    [string]$SqlImageMcr = "mcr.microsoft.com/mssql/server:2022-latest",
    [string]$SqlImageAcrTag = "mssql:2022",
    [string]$AppImage = ""                 # ex.: "acrXXXX.azurecr.io/seuapp:latest"; se vazio, o APP não será criado
)

# =============== Funções utilitárias de UX (guia interativo) ===============
function Show-Banner($title) {
    Write-Host ""
    Write-Host "========================================================" -ForegroundColor Cyan
    Write-Host " $title" -ForegroundColor Cyan
    Write-Host "========================================================" -ForegroundColor Cyan
    Write-Host ""
}

function Show-Step($text) {
    Write-Host ("==> " + $text) -ForegroundColor Yellow
}

function Show-Info($text) {
    Write-Host ("    " + $text) -ForegroundColor DarkGray
}

function Show-Ok($text) {
    Write-Host ("[OK] " + $text) -ForegroundColor Green
}

function Show-Warn($text) {
    Write-Host ("[!] " + $text) -ForegroundColor DarkYellow
}

function Require-Cli([string]$name) {
    if (-not (Get-Command $name -ErrorAction SilentlyContinue)) {
        throw "Ferramenta '$name' não encontrada no PATH."
    }
}

# =============== Introdução guiada ===============
Show-Banner "Deploy de APP + SQL Server no Azure (ACI + ACR + Storage + VNET)"

Write-Host "Este script irá:" -ForegroundColor White
Show-Info "- Criar Resource Group, ACR, Storage e Rede (VNET/Subnet)"
Show-Info "- Subir SQL Server em Azure Container Instances com volume persistente (Azure Files)"
Show-Info "- Criar Database e aplicar o 'schema.sql' (schema 'app' e FKs com ON DELETE CASCADE)"
Show-Info "- (Opcional) Subir seu APP em ACI conectado ao SQL"
Write-Host ""

Write-Host "Pré-requisitos:" -ForegroundColor White
Show-Info "1) Azure CLI instalado e autenticado (az login)"
Show-Info "2) Arquivo 'schema.sql' na mesma pasta deste script"
Show-Info "3) (Opcional) Sua imagem do app enviada para o ACR (ou ajuste -AppImage)"
Write-Host ""

Write-Host "Parâmetros efetivos:" -ForegroundColor White
Show-Info ("Resource Group.....: {0}" -f $RG)
Show-Info ("Location...........: {0}" -f $Location)
Show-Info ("ACR................: {0}" -f $AcrName)
Show-Info ("Storage............: {0}" -f $StorageName)
Show-Info ("File Share.........: {0}" -f $ShareName)
Show-Info ("VNET/Subnet........: {0} / {1}" -f $VnetName, $SubnetName)
Show-Info ("SQL ACI/DNS........: {0} / {1}" -f $AciSqlName, $SqlDnsLabel)
Show-Info ("DB Name............: {0}" -f $DbName)
Show-Info ("Schema File........: {0}" -f $SchemaFile)
Show-Info ("APP Image..........: {0}" -f ($(if ($AppImage) { $AppImage } else { "<não definido>" })))
Write-Host ""

# Pausa rápida opcional (dá tempo de ler)
Start-Sleep -Seconds 3

# =============== Checagens ===============
Show-Step "Verificando dependências"
Require-Cli az
Show-Ok "Azure CLI encontrado"

if (-not (Test-Path -Path $SchemaFile -PathType Leaf)) {
    throw "Arquivo '$SchemaFile' não encontrado. Coloque o schema.sql na mesma pasta."
}
Show-Ok "'$SchemaFile' encontrado"

# =============== Criação de recursos ===============
Show-Step "Criando Resource Group"
az group create -n $RG -l $Location | Out-Null
Show-Ok "Resource Group criado"

Show-Step "Criando ACR"
az acr create -g $RG -n $AcrName --sku Basic | Out-Null
az acr login -n $AcrName | Out-Null
Show-Ok "ACR criado e login realizado"

Show-Step "Importando imagem oficial do SQL Server para o seu ACR"
Show-Info ("Imagem: {0}  ->  {1}" -f $SqlImageMcr, $SqlImageAcrTag)
az acr import -n $AcrName --source $SqlImageMcr --image $SqlImageAcrTag | Out-Null
Show-Ok "Imagem importada para o ACR"

Show-Step "Criando Storage Account e Azure File Share (persistência do SQL)"
az storage account create -g $RG -n $StorageName -l $Location --sku Standard_LRS | Out-Null
$saKey = az storage account keys list -g $RG -n $StorageName --query "[0].value" -o tsv
az storage share-rm create --resource-group $RG --storage-account $StorageName --name $ShareName --access-tier Hot | Out-Null
Show-Ok "Storage e File Share criados"

Show-Step "Criando VNET e Subnet"
az network vnet create -g $RG -n $VnetName --address-prefix $VnetPrefix `
    --subnet-name $SubnetName --subnet-prefix $SubnetPrefix | Out-Null
$subnetId = az network vnet subnet show -g $RG --vnet-name $VnetName -n $SubnetName --query id -o tsv
Show-Ok "Rede criada"

# =============== ACI: SQL Server ===============
Show-Step "Criando ACI do SQL Server (com volume persistente)"
az container create -g $RG -n $AciSqlName `
    --image "$AcrName.azurecr.io/$SqlImageAcrTag" `
    --dns-name-label $SqlDnsLabel `
    --ports 1433 `
    --registry-login-server "$AcrName.azurecr.io" `
    --environment-variables ACCEPT_EULA=Y MSSQL_PID=$SqlEdition `
    --secure-environment-variables SA_PASSWORD=$SaPassword `
    --ip-address Public `
    --cpu 2 --memory 4 `
    --subnet $subnetId `
    --azure-file-volume-account-name $StorageName `
    --azure-file-volume-account-key $saKey `
    --azure-file-volume-share-name $ShareName `
    --azure-file-volume-mount-path /var/opt/mssql | Out-Null
$sqlFqdn = az container show -g $RG -n $AciSqlName --query "ipAddress.fqdn" -o tsv
Show-Ok ("SQL ACI criado: {0}" -f $sqlFqdn)

Show-Step "Aguardando SQL iniciar (25s)"
Start-Sleep -Seconds 25
Show-Ok "Provávelmente operacional"

# =============== Banco de dados + schema ===============
Show-Step ("Criando database '{0}' (se não existir)" -f $DbName)
az container exec -g $RG -n $AciSqlName --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -U sa -P '$SaPassword' -Q 'IF DB_ID(''$DbName'') IS NULL CREATE DATABASE [$DbName];'" | Out-Null
Show-Ok "Database OK"

Show-Step "Enviando schema.sql para o container"
Get-Content -Raw -Path $SchemaFile | az container exec -g $RG -n $AciSqlName --exec-command "/bin/bash -lc 'cat > /tmp/schema.sql'"
Show-Ok "schema.sql copiado para /tmp/schema.sql"

Show-Step "Aplicando DDL no banco"
az container exec -g $RG -n $AciSqlName --exec-command "/opt/mssql-tools/bin/sqlcmd -S localhost -d '$DbName' -U sa -P '$SaPassword' -i /tmp/schema.sql" | Out-Null
Show-Ok "DDL aplicado com sucesso"

# =============== ACI: APP (opcional) ===============
$createdApp = $false
if ($AppImage -and $AppImage.Trim() -ne "") {
    Show-Step ("Criando ACI do APP com imagem '{0}'" -f $AppImage)
    az container create -g $RG -n $AciAppName `
        --image $AppImage `
        --assign-identity `
        --registry-login-server "$AcrName.azurecr.io" `
        --cpu 1 --memory 2 `
        --subnet $subnetId `
        --restart-policy OnFailure `
        --environment-variables `
        SPRING_DATASOURCE_URL=("jdbc:sqlserver://{0}:1433;databaseName={1};encrypt=false" -f $sqlFqdn, $DbName) `
        SPRING_DATASOURCE_USERNAME="sa" `
        SPRING_DATASOURCE_PASSWORD=$SaPassword `
        SPRING_JPA_HIBERNATE_DDL_AUTO="none" `
        SPRING_JPA_PROPERTIES_HIBERNATE_DIALECT="org.hibernate.dialect.SQLServerDialect" | Out-Null

    $appIdentity = az container show -g $RG -n $AciAppName --query "identity.principalId" -o tsv
    az role assignment create --assignee $appIdentity --role AcrPull --scope (az acr show -n $AcrName --query id -o tsv) | Out-Null
    $createdApp = $true
    Show-Ok "APP criado e com permissão AcrPull"
}
else {
    Show-Warn "APP não criado porque -AppImage não foi definido."
    Show-Info "Ex.: .\deploy.ps1 -AppImage ""$AcrName.azurecr.io/seuapp:latest"" -SaPassword ""Sua_Senha_F0rte!"""
}

# =============== Resumo final ===============
Show-Banner "Resumo do Deploy"

Show-Info ("Resource Group......: {0}" -f $RG)
Show-Info ("Região..............: {0}" -f $Location)
Show-Info ("ACR.................: {0}.azurecr.io" -f $AcrName)
Show-Info ("Storage / Share.....: {0} / {1}" -f $StorageName, $ShareName)
Show-Info ("VNET / Subnet.......: {0} / {1}" -f $VnetName, $SubnetName)
Show-Info ("SQL FQDN............: {0}:1433" -f $sqlFqdn)
Show-Info ("Database............: {0}" -f $DbName)
if ($createdApp) {
    Show-Info ("APP ACI.............: {0}" -f $AciAppName)
    Show-Info ("APP conectado em....: jdbc:sqlserver://$sqlFqdn:1433;databaseName=$DbName;encrypt=false")
}
else {
    Show-Info ("APP.................: <não criado>")
}

Write-Host ""
Write-Host "Como conectar ao SQL (SSMS/sqlcmd):" -ForegroundColor White
Show-Info ("Servidor: {0},1433" -f $sqlFqdn)
Show-Info ("Banco...: {0}" -f $DbName)
Show-Info ("Usuário.: sa")
Show-Info ("Senha...: (a que você definiu em -SaPassword)")

Write-Host ""
Show-Ok "Deploy concluído."
Write-Host ""
