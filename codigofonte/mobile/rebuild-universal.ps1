# Script para rebuild universal (Android + iOS) com cache limpo
# Dover Mobile - Build Universal

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Dover Mobile - Rebuild Universal" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está no diretório correto
if (!(Test-Path "package.json")) {
    Write-Host "ERRO: Execute este script na pasta mobile/" -ForegroundColor Red
    exit 1
}

Write-Host "1. Verificando versões..." -ForegroundColor Yellow
Write-Host ""

# Verificar Expo CLI
$expoVersion = npx expo --version 2>&1
Write-Host "   Expo CLI: $expoVersion" -ForegroundColor Green

# Verificar EAS CLI
$easVersion = eas --version 2>&1
Write-Host "   EAS CLI: $easVersion" -ForegroundColor Green

# Verificar login
$easUser = eas whoami 2>&1
Write-Host "   Usuario EAS: $easUser" -ForegroundColor Green
Write-Host ""

# Perguntar se deseja limpar cache local
Write-Host "2. Deseja limpar cache local? (s/N): " -ForegroundColor Yellow -NoNewline
$cleanCache = Read-Host

if ($cleanCache -eq "s" -or $cleanCache -eq "S") {
    Write-Host ""
    Write-Host "   Limpando node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue

    Write-Host "   Limpando .expo..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue

    Write-Host "   Limpando package-lock.json..." -ForegroundColor Yellow
    Remove-Item -Force package-lock.json -ErrorAction SilentlyContinue

    Write-Host "   Reinstalando dependencias..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Perguntar se deseja fazer prebuild
Write-Host "3. Deseja gerar configuracao nativa (prebuild)? (s/N): " -ForegroundColor Yellow -NoNewline
$doPrebuild = Read-Host

if ($doPrebuild -eq "s" -or $doPrebuild -eq "S") {
    Write-Host ""
    Write-Host "   Executando prebuild..." -ForegroundColor Yellow
    npx expo prebuild --clean
    Write-Host ""
}

# Escolher plataforma
Write-Host "4. Escolha a plataforma:" -ForegroundColor Yellow
Write-Host "   1. Android (APK)" -ForegroundColor Cyan
Write-Host "   2. iOS (IPA)" -ForegroundColor Cyan
Write-Host "   3. Ambas (Android + iOS)" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Plataforma (1/2/3): " -ForegroundColor Yellow -NoNewline
$platform = Read-Host

# Escolher perfil de build
Write-Host ""
Write-Host "5. Escolha o perfil de build:" -ForegroundColor Yellow
Write-Host "   1. preview (desenvolvimento interno)" -ForegroundColor Cyan
Write-Host "   2. production (producao)" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Perfil (1/2): " -ForegroundColor Yellow -NoNewline
$buildProfile = Read-Host

$profileName = "preview"
if ($buildProfile -eq "2") {
    $profileName = "production"
}

Write-Host ""
Write-Host "6. Iniciando build..." -ForegroundColor Yellow
Write-Host "   Perfil: $profileName" -ForegroundColor Cyan
Write-Host "   Clear Cache: SIM" -ForegroundColor Cyan
Write-Host ""

# Executar build baseado na plataforma escolhida
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Executando EAS Build" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

if ($platform -eq "1") {
    Write-Host "   Platform: Android (APK)" -ForegroundColor Cyan
    eas build -p android --profile $profileName --clear-cache
} elseif ($platform -eq "2") {
    Write-Host "   Platform: iOS (IPA)" -ForegroundColor Cyan
    Write-Host "   ⚠️  Certifique-se de ter Apple Developer configurado!" -ForegroundColor Yellow
    eas build -p ios --profile $profileName --clear-cache
} elseif ($platform -eq "3") {
    Write-Host "   Platform: Android + iOS" -ForegroundColor Cyan
    Write-Host "   ⚠️  Isso pode levar bastante tempo..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "   Iniciando build Android..." -ForegroundColor Yellow
    eas build -p android --profile $profileName --clear-cache
    Write-Host ""
    Write-Host "   Iniciando build iOS..." -ForegroundColor Yellow
    Write-Host "   ⚠️  Certifique-se de ter Apple Developer configurado!" -ForegroundColor Yellow
    eas build -p ios --profile $profileName --clear-cache
} else {
    Write-Host "Opção inválida!" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Build Iniciado!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Para verificar o progresso:" -ForegroundColor Cyan
Write-Host "  eas build:list" -ForegroundColor Yellow
Write-Host ""
Write-Host "Para ver logs:" -ForegroundColor Cyan
Write-Host "  eas build:view [BUILD_ID]" -ForegroundColor Yellow
Write-Host ""
Write-Host "Para cancelar:" -ForegroundColor Cyan
Write-Host "  eas build:cancel [BUILD_ID]" -ForegroundColor Yellow
Write-Host ""

