# Script para rebuild do APK/IPA com cache limpo
# Dover Mobile - Build Android APK e iOS IPA
# Versao 2.0 - Com fix de classes duplicadas (AndroidX)

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "  Dover Mobile - Rebuild App v2.0" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se está no diretório correto
if (!(Test-Path "package.json")) {
    Write-Host "ERRO: Execute este script na pasta mobile/" -ForegroundColor Red
    exit 1
}

# Verificar plugin de fix de classes duplicadas
Write-Host "Verificando plugin de fix AndroidX..." -ForegroundColor Yellow
$pluginExists = Test-Path "plugins\withAndroidFixDuplicateClasses.js"
$pluginInAppJson = Select-String -Path "app.json" -Pattern "withAndroidFixDuplicateClasses" -Quiet

if ($pluginExists -and $pluginInAppJson) {
    Write-Host "   ✅ Plugin AndroidX fix: ATIVO" -ForegroundColor Green
    Write-Host "   (Corrige erro de classes duplicadas automaticamente)" -ForegroundColor Gray
} else {
    Write-Host "   ⚠️  Plugin AndroidX fix: NAO ENCONTRADO" -ForegroundColor Yellow
    Write-Host "   Builds Android podem falhar com erro de classes duplicadas!" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Para corrigir:" -ForegroundColor Yellow
    Write-Host "   1. Verifique se existe: plugins/withAndroidFixDuplicateClasses.js" -ForegroundColor White
    Write-Host "   2. Verifique app.json, secao plugins: ['./plugins/withAndroidFixDuplicateClasses.js']" -ForegroundColor White
    Write-Host ""
    Write-Host "   Continuar mesmo assim? (s/N): " -ForegroundColor Yellow -NoNewline
    $continueWithoutPlugin = Read-Host
    if ($continueWithoutPlugin -ne "s" -and $continueWithoutPlugin -ne "S") {
        Write-Host "   Build cancelado. Corrija o plugin primeiro." -ForegroundColor Red
        exit 1
    }
}
Write-Host ""

Write-Host "1. Verificando versões..." -ForegroundColor Yellow
Write-Host ""

# Verificar Expo CLI
$expoVersion = npx expo --version 2>&1
Write-Host "   Expo CLI: $expoVersion" -ForegroundColor Green

# Verificar EAS CLI
$easInstalled = Get-Command eas -ErrorAction SilentlyContinue
if ($easInstalled) {
    $easVersion = eas --version 2>&1
    Write-Host "   EAS CLI: $easVersion" -ForegroundColor Green

    # Verificar login
    $easUser = eas whoami 2>&1
    Write-Host "   Usuario EAS: $easUser" -ForegroundColor Green
} else {
    Write-Host "   EAS CLI: NAO INSTALADO" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Para instalar: npm install -g eas-cli" -ForegroundColor Yellow
    Write-Host ""
    exit 1
}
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

    Write-Host "   Limpando android/.gradle..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force android\.gradle -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force android\app\build -ErrorAction SilentlyContinue

    Write-Host "   Limpando ios/build..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force ios\build -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force ios\Pods -ErrorAction SilentlyContinue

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
    Write-Host "   (Plugin AndroidX sera aplicado automaticamente)" -ForegroundColor Gray
    npx expo prebuild --clean

    # Verificar se o plugin foi aplicado nos arquivos gerados
    Write-Host ""
    Write-Host "   Verificando se plugin foi aplicado..." -ForegroundColor Yellow
    $fixApplied = Select-String -Path "android\app\build.gradle" -Pattern "FIX: Excluir Android Support Library" -Quiet
    if ($fixApplied) {
        Write-Host "   ✅ Plugin aplicado com sucesso no build.gradle" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  Plugin NAO foi aplicado! Build pode falhar!" -ForegroundColor Red
        Write-Host "   Verifique: SOLUCAO_ERRO_CLASSES_DUPLICADAS.md" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Escolher plataforma
Write-Host "4. Escolha a plataforma:" -ForegroundColor Yellow
Write-Host "   1. Android (APK)" -ForegroundColor Cyan
Write-Host "   2. iOS (IPA)" -ForegroundColor Cyan
Write-Host "   3. Ambos (Android + iOS)" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Plataforma (1/2/3): " -ForegroundColor Yellow -NoNewline
$platformChoice = Read-Host

$platform = "android"
$platformName = "Android"
if ($platformChoice -eq "2") {
    $platform = "ios"
    $platformName = "iOS"
} elseif ($platformChoice -eq "3") {
    $platform = "all"
    $platformName = "Android + iOS"
}

# Escolher perfil de build
Write-Host ""
Write-Host "5. Escolha o perfil de build:" -ForegroundColor Yellow
Write-Host "   1. development (desenvolvimento local - API local)" -ForegroundColor Cyan
Write-Host "   2. preview (teste interno - API Azure)" -ForegroundColor Cyan
Write-Host "   3. production (producao - API Azure)" -ForegroundColor Cyan
Write-Host "   4. production-store (lojas - API Azure)" -ForegroundColor Cyan
Write-Host ""
Write-Host "   Perfil (1/2/3/4): " -ForegroundColor Yellow -NoNewline
$buildProfile = Read-Host

$profileName = "preview"
$apiInfo = "API Azure (producao)"
if ($buildProfile -eq "1") {
    $profileName = "development"
    $apiInfo = "API Local (192.168.x.x)"
} elseif ($buildProfile -eq "2") {
    $profileName = "preview"
    $apiInfo = "API Azure (apidover.azurewebsites.net)"
} elseif ($buildProfile -eq "3") {
    $profileName = "production"
    $apiInfo = "API Azure (apidover.azurewebsites.net)"
} elseif ($buildProfile -eq "4") {
    $profileName = "production-store"
    $apiInfo = "API Azure (apidover.azurewebsites.net)"
}

Write-Host ""
Write-Host "6. Confirmacao do Build..." -ForegroundColor Yellow
Write-Host "   Perfil: $profileName" -ForegroundColor Cyan
Write-Host "   API: $apiInfo" -ForegroundColor Cyan
Write-Host "   Platform: $platformName" -ForegroundColor Cyan
Write-Host "   Clear Cache: SIM" -ForegroundColor Cyan
Write-Host ""
Write-Host "   IMPORTANTE:" -ForegroundColor Red
if ($profileName -eq "development") {
    Write-Host "   - Build de DESENVOLVIMENTO" -ForegroundColor Yellow
    Write-Host "   - Conecta na API LOCAL (verifique se backend esta rodando)" -ForegroundColor Yellow
    Write-Host "   - Requer IP local detectado (npm run detect-ip)" -ForegroundColor Yellow
} else {
    Write-Host "   - Build de PRODUCAO" -ForegroundColor Yellow
    Write-Host "   - Conecta na API AZURE: https://apidover.azurewebsites.net" -ForegroundColor Yellow
    Write-Host "   - Nao precisa de backend local" -ForegroundColor Yellow
}
Write-Host ""
Write-Host "   Continuar? (s/N): " -ForegroundColor Yellow -NoNewline
$confirmBuild = Read-Host

if ($confirmBuild -ne "s" -and $confirmBuild -ne "S") {
    Write-Host ""
    Write-Host "Build cancelado pelo usuario." -ForegroundColor Red
    exit 0
}
Write-Host ""

# Executar build
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Executando EAS Build" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

if ($platform -eq "android") {
    Write-Host "Iniciando build Android..." -ForegroundColor Cyan
    eas build -p android --profile $profileName --clear-cache
} elseif ($platform -eq "ios") {
    Write-Host "Iniciando build iOS..." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "NOTA: Para build iOS voce precisa:" -ForegroundColor Yellow
    Write-Host "  - Conta de desenvolvedor Apple ($99/ano)" -ForegroundColor Yellow
    Write-Host "  - Certificados configurados no EAS" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Continuar? (s/N): " -ForegroundColor Yellow -NoNewline
    $confirmIOS = Read-Host

    if ($confirmIOS -eq "s" -or $confirmIOS -eq "S") {
        eas build -p ios --profile $profileName --clear-cache
    } else {
        Write-Host "Build iOS cancelado." -ForegroundColor Red
        exit 0
    }
} else {
    Write-Host "Iniciando build Android + iOS..." -ForegroundColor Cyan
    Write-Host ""
    Write-Host "NOTA: Para build iOS voce precisa:" -ForegroundColor Yellow
    Write-Host "  - Conta de desenvolvedor Apple ($99/ano)" -ForegroundColor Yellow
    Write-Host "  - Certificados configurados no EAS" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Continuar? (s/N): " -ForegroundColor Yellow -NoNewline
    $confirmBoth = Read-Host

    if ($confirmBoth -eq "s" -or $confirmBoth -eq "S") {
        eas build -p all --profile $profileName --clear-cache
    } else {
        Write-Host "Build iOS cancelado. Continuando apenas com Android..." -ForegroundColor Yellow
        eas build -p android --profile $profileName --clear-cache
    }
}

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  Build Iniciado!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "COMANDOS UTEIS:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Verificar progresso:" -ForegroundColor Cyan
Write-Host "    eas build:list" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Ver logs do build:" -ForegroundColor Cyan
Write-Host "    eas build:view [BUILD_ID]" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Baixar o APK/IPA:" -ForegroundColor Cyan
Write-Host "    eas build:download --platform android" -ForegroundColor Yellow
Write-Host "    eas build:download --platform ios" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Cancelar build:" -ForegroundColor Cyan
Write-Host "    eas build:cancel [BUILD_ID]" -ForegroundColor Yellow
Write-Host ""
Write-Host "VERIFICAR API NO APP:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Ao abrir o app, verifique os logs:" -ForegroundColor White
if ($profileName -eq "development") {
    Write-Host "    🔧 PERFIL ATIVO: Desenvolvimento Local" -ForegroundColor Green
    Write-Host "    🌐 API_URL: http://192.168.x.x:8000" -ForegroundColor Green
} else {
    Write-Host "    🔧 PERFIL ATIVO: Producao Azure" -ForegroundColor Green
    Write-Host "    🌐 API_URL: https://apidover.azurewebsites.net" -ForegroundColor Green
}
Write-Host ""
Write-Host "  Se nao aparecer a API correta, reporte o problema!" -ForegroundColor Yellow
Write-Host ""

Write-Host "SOLUCAO DE PROBLEMAS:" -ForegroundColor Cyan
Write-Host ""
Write-Host "  Se o build Android falhar com 'Duplicate class':" -ForegroundColor White
Write-Host "    1. Verifique: SOLUCAO_ERRO_CLASSES_DUPLICADAS.md" -ForegroundColor Yellow
Write-Host "    2. Certifique-se que o plugin esta ativo (verificado no inicio)" -ForegroundColor Yellow
Write-Host "    3. Execute novamente: npx expo prebuild --clean" -ForegroundColor Yellow
Write-Host "    4. Tente o build novamente" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Documentacao completa:" -ForegroundColor White
Write-Host "    - RESUMO_EXECUTIVO_SOLUCAO.md" -ForegroundColor Cyan
Write-Host "    - ANALISE_LOGS_BUILD.md" -ForegroundColor Cyan
Write-Host "    - BUILD_GUIDE.md" -ForegroundColor Cyan
Write-Host ""
