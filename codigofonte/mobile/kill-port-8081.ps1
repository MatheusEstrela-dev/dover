# Script para liberar a porta 8081
Write-Host "Procurando processos na porta 8081..." -ForegroundColor Yellow

$port = 8081
$connections = netstat -ano | findstr ":$port"

if ($connections) {
    Write-Host "Porta $port em uso. Encerrando processos..." -ForegroundColor Red

    $connections -split "`n" | ForEach-Object {
        if ($_ -match '\s+(\d+)\s*$') {
            $processId = $matches[1]
            try {
                Stop-Process -Id $processId -Force -ErrorAction SilentlyContinue
                Write-Host "Processo $processId encerrado." -ForegroundColor Green
            } catch {
                Write-Host "Não foi possível encerrar processo $processId" -ForegroundColor Yellow
            }
        }
    }

    Start-Sleep -Seconds 2
    Write-Host "Porta $port liberada!" -ForegroundColor Green
} else {
    Write-Host "Porta $port já está livre." -ForegroundColor Green
}
