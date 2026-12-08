# 🚀 Script de Deploy para Azure - Dover Frontend
# PowerShell Script para Windows
# Versão: 1.0.0

param(
    [Parameter(Mandatory=$false)]
    [ValidateSet("build", "push", "deploy", "all", "logs")]
    [string]$Action = "all",

    [Parameter(Mandatory=$false)]
    [string]$ResourceGroup = "dover-rg",

    [Parameter(Mandatory=$false)]
    [string]$WebAppName = "doversite",

    [Parameter(Mandatory=$false)]
    [string]$ACRName = "apidover",

    [Parameter(Mandatory=$false)]
    [string]$ImageName = "dover-frontend"
)

# Cores para output
function Write-ColorOutput($ForegroundColor) {
    $fc = $host.UI.RawUI.ForegroundColor
    $host.UI.RawUI.ForegroundColor = $ForegroundColor
    if ($args) {
        Write-Output $args
    }
    $host.UI.RawUI.ForegroundColor = $fc
}

function Write-Header {
    Write-ColorOutput Blue "========================================"
    Write-ColorOutput Blue "  Dover Frontend - Azure Deploy"
    Write-ColorOutput Blue "========================================"
    Write-Output ""
}

function Write-Success {
    param([string]$Message)
    Write-ColorOutput Green "✅ $Message"
}

function Write-Error-Custom {
    param([string]$Message)
    Write-ColorOutput Red "❌ $Message"
}

function Write-Warning-Custom {
    param([string]$Message)
    Write-ColorOutput Yellow "⚠️  $Message"
}

function Write-Info {
    param([string]$Message)
    Write-ColorOutput Cyan "ℹ️  $Message"
}

Write-Header

# Verificar pré-requisitos
Write-Info "Verificando pré-requisitos..."

# Verificar Docker
if (!(Get-Command docker -ErrorAction SilentlyContinue)) {
    Write-Error-Custom "Docker não encontrado. Instale: https://www.docker.com/"
    exit 1
}

# Verificar Azure CLI
$azInstalled = Get-Command az -ErrorAction SilentlyContinue
if (!$azInstalled) {
    Write-Warning-Custom "Azure CLI não encontrado"
    Write-Info "Deseja instalar o Azure CLI agora? (S/N)"
    $install = Read-Host
    if ($install -eq "S" -or $install -eq "s") {
        Write-Info "Instalando Azure CLI..."
        Invoke-WebRequest -Uri https://aka.ms/installazurecliwindows -OutFile .\AzureCLI.msi
        Start-Process msiexec.exe -Wait -ArgumentList '/I AzureCLI.msi /quiet'
        Remove-Item .\AzureCLI.msi
        Write-Success "Azure CLI instalado! Reinicie o PowerShell e execute o script novamente."
        exit 0
    } else {
        Write-Error-Custom "Azure CLI é necessário para continuar"
        Write-Info "Instalação manual: https://aka.ms/azure-cli"
        exit 1
    }
}

Write-Success "Pré-requisitos verificados"
Write-Output ""

# Configurações
$ACRLoginServer = "$ACRName.azurecr.io"
$ImageTag = Get-Date -Format "yyyyMMdd-HHmmss"
$ImageFull = "${ACRLoginServer}/${ImageName}:latest"
$ImageTagged = "${ACRLoginServer}/${ImageName}:${ImageTag}"

# Função para fazer build
function Build-Image {
    Write-Info "🔨 Fazendo build da imagem Docker..."

    Set-Location -Path "..\..\codigofonte\frontend"

    $buildArgs = @(
        "build",
        "--target", "serve",
        "-t", $ImageFull,
        "-t", $ImageTagged,
        "."
    )

    docker @buildArgs

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Imagem buildada com sucesso!"
        Write-Info "Tags: $ImageFull, $ImageTagged"
    } else {
        Write-Error-Custom "Falha no build da imagem"
        exit 1
    }
}

# Função para fazer push
function Push-Image {
    Write-Info "📤 Fazendo login no Azure Container Registry..."

    # Verificar se está logado no Azure
    $azAccount = az account show 2>$null
    if ($LASTEXITCODE -ne 0) {
        Write-Info "Fazendo login no Azure..."
        az login
    }

    $subscription = az account show --query name -o tsv
    Write-Success "Logado na subscription: $subscription"

    # Login no ACR
    az acr login --name $ACRName

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Login no ACR realizado"
    } else {
        Write-Error-Custom "Falha no login do ACR"
        exit 1
    }

    # Push das imagens
    Write-Info "📦 Fazendo push da imagem para ACR..."

    docker push $ImageFull
    docker push $ImageTagged

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Imagens enviadas para ACR!"
    } else {
        Write-Error-Custom "Falha no push das imagens"
        exit 1
    }
}

# Função para fazer deploy
function Deploy-WebApp {
    Write-Info "🚀 Atualizando Web App..."

    # Atualizar configuração do container
    az webapp config container set `
        --name $WebAppName `
        --resource-group $ResourceGroup `
        --docker-custom-image-name $ImageTagged `
        --docker-registry-server-url "https://$ACRLoginServer"

    if ($LASTEXITCODE -ne 0) {
        Write-Error-Custom "Falha ao atualizar configuração do Web App"
        exit 1
    }

    Write-Success "Configuração atualizada"

    # Restart do Web App
    Write-Info "🔄 Reiniciando Web App..."
    az webapp restart --name $WebAppName --resource-group $ResourceGroup

    if ($LASTEXITCODE -eq 0) {
        Write-Success "Web App reiniciado!"
    } else {
        Write-Error-Custom "Falha ao reiniciar Web App"
        exit 1
    }
}

# Função para ver logs
function Show-Logs {
    Write-Info "📋 Logs do Web App:"
    Write-Output ""
    az webapp log tail --name $WebAppName --resource-group $ResourceGroup
}

# Executar ação solicitada
switch ($Action) {
    "build" {
        Build-Image
    }
    "push" {
        Push-Image
    }
    "deploy" {
        Deploy-WebApp
    }
    "logs" {
        Show-Logs
    }
    "all" {
        Write-Info "Executando deploy completo..."
        Write-Output ""

        Build-Image
        Write-Output ""

        Push-Image
        Write-Output ""

        Deploy-WebApp
        Write-Output ""

        Write-ColorOutput Green "========================================"
        Write-Success "Deploy completo!"
        Write-ColorOutput Green "========================================"
        Write-Output ""
        Write-Info "🌐 Site: https://${WebAppName}.azurewebsites.net"
        Write-Info "📊 Portal: https://portal.azure.com"
        Write-Output ""
        Write-Info "Aguarde 2-3 minutos para o site estar disponível"
        Write-Output ""

        # Perguntar se quer ver os logs
        Write-Info "Deseja ver os logs do deployment? (S/N)"
        $viewLogs = Read-Host
        if ($viewLogs -eq "S" -or $viewLogs -eq "s") {
            Show-Logs
        }
    }
}

Write-ColorOutput Green "🎉 Processo concluído!"
