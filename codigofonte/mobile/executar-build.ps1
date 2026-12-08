# Script para executar build do APK
Write-Host "🚀 Configurando e compilando APK do Dover Mobile..." -ForegroundColor Cyan
Write-Host ""

$mobilePath = "C:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\mobile"
Set-Location $mobilePath

# Verificar se ja esta configurado
if (Test-Path ".easrc") {
    Write-Host "✅ Projeto ja configurado!" -ForegroundColor Green
    Write-Host ""
    Write-Host "🏗️  Iniciando build do APK..." -ForegroundColor Cyan
    eas build --platform android --profile preview
} else {
    Write-Host "⚠️  Projeto ainda nao esta configurado." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📋 Execute os seguintes comandos manualmente:" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Configure o projeto (primeira vez):" -ForegroundColor White
    Write-Host "   eas init" -ForegroundColor Green
    Write-Host "   Quando perguntado, escolha yes para criar o projeto" -ForegroundColor Gray
    Write-Host ""
    Write-Host "2. Depois execute o build:" -ForegroundColor White
    Write-Host "   eas build --platform android --profile preview" -ForegroundColor Green
    Write-Host ""
    Write-Host "💡 Ou execute este script novamente apos configurar!" -ForegroundColor Yellow
    Write-Host ""
    
    # Perguntar se quer executar eas init agora
    $response = Read-Host "Deseja executar eas init agora? (S/N)"
    if ($response -eq "S" -or $response -eq "s" -or $response -eq "Y" -or $response -eq "y") {
        Write-Host ""
        Write-Host "⚙️  Executando eas init..." -ForegroundColor Cyan
        Write-Host "   Quando perguntado, escolha yes" -ForegroundColor Gray
        Write-Host ""
        eas init
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host ""
            Write-Host "✅ Projeto configurado com sucesso!" -ForegroundColor Green
            Write-Host ""
            Write-Host "🏗️  Iniciando build do APK..." -ForegroundColor Cyan
            eas build --platform android --profile preview
        }
    }
}
