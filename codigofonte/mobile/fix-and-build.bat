@echo off
REM ====================================================================
REM Script para corrigir erro de classes duplicadas e buildar APK
REM ====================================================================

echo.
echo ====================================================================
echo DOVER MOBILE - FIX AND BUILD APK
echo ====================================================================
echo.

REM Configurar JAVA_HOME
echo [1/4] Configurando JAVA_HOME...
set JAVA_HOME=C:\Program Files\Eclipse Adoptium\jdk-17.0.16.8-hotspot
echo JAVA_HOME: %JAVA_HOME%
echo.

REM Limpar builds anteriores
echo [2/4] Limpando builds anteriores...
cd android
call gradlew clean
if %ERRORLEVEL% NEQ 0 (
    echo ERRO: Falha ao limpar build
    pause
    exit /b 1
)
echo Build limpo com sucesso!
echo.

REM Limpar cache do node_modules (opcional mas recomendado)
echo [3/4] Limpando cache...
cd ..
rmdir /s /q node_modules\.cache 2>nul
echo Cache limpo!
echo.

REM Executar build do APK
echo [4/4] Buildando APK de release...
echo Este processo pode demorar alguns minutos...
echo.
cd android
call gradlew assembleRelease
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ====================================================================
    echo ERRO: Falha no build do APK
    echo ====================================================================
    echo.
    pause
    exit /b 1
)

echo.
echo ====================================================================
echo BUILD CONCLUIDO COM SUCESSO!
echo ====================================================================
echo.
echo O APK foi gerado em:
echo android\app\build\outputs\apk\release\app-release.apk
echo.
pause
