#!/usr/bin/env python3
"""
Script completo para iniciar o Dover com backend FastAPI e Streamlit Dashboard
"""

import os
import sys
import asyncio
import uvicorn
import subprocess
import time
import threading
from pathlib import Path

# Configurar variáveis de ambiente
os.environ["DATABASE_TYPE"] = "azure"
os.environ["MONGO_URI"] = "mongodb+srv://<usuario>:<senha>@<seu-cluster>/"
os.environ["MONGODB_AZURE_DATABASE"] = "Dover"
os.environ["STREAMLIT_AUTO_START"] = "true"
os.environ["STREAMLIT_PORT"] = "8501"
os.environ["STREAMLIT_HOST"] = "0.0.0.0"

def check_streamlit():
    """Verifica se o Streamlit está instalado"""
    try:
        import streamlit
        print(f"✅ Streamlit encontrado: versão {streamlit.__version__}")
        return True
    except ImportError:
        print("❌ Streamlit não encontrado. Instalando...")
        try:
            subprocess.check_call([sys.executable, "-m", "pip", "install", "streamlit"])
            print("✅ Streamlit instalado com sucesso!")
            return True
        except subprocess.CalledProcessError as e:
            print(f"❌ Erro ao instalar Streamlit: {e}")
            return False

def start_streamlit_manual():
    """Inicia o Streamlit manualmente se o auto-start falhar"""
    dashboard_path = Path(__file__).parent / "DASHBOARD" / "dash_projeto_dover.py"
    
    if not dashboard_path.exists():
        print(f"❌ Dashboard não encontrado em: {dashboard_path}")
        return None
    
    cmd = [
        sys.executable, "-m", "streamlit", "run",
        str(dashboard_path),
        "--server.port", "8501",
        "--server.address", "0.0.0.0",
        "--server.headless", "true",
        "--server.runOnSave", "false",
        "--server.enableCORS", "false",
        "--server.enableXsrfProtection", "false",
        "--logger.level", "warning"
    ]
    
    try:
        print("🚀 Iniciando Streamlit Dashboard...")
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True
        )
        
        # Aguardar um pouco para verificar se iniciou
        time.sleep(3)
        
        if process.poll() is None:
            print("✅ Streamlit Dashboard iniciado com sucesso!")
            print("📊 Dashboard disponível em: http://localhost:8501")
            return process
        else:
            stdout, stderr = process.communicate()
            print(f"❌ Erro ao iniciar Streamlit:")
            print(f"STDOUT: {stdout}")
            print(f"STDERR: {stderr}")
            return None
            
    except Exception as e:
        print(f"❌ Erro ao executar Streamlit: {e}")
        return None

def main():
    """Função principal"""
    print("🚀 Iniciando Dover - Sistema Completo")
    print("=" * 50)
    
    # Verificar e instalar Streamlit se necessário
    if not check_streamlit():
        print("❌ Não foi possível configurar o Streamlit")
        return
    
    # Tentar iniciar o Streamlit manualmente primeiro
    streamlit_process = start_streamlit_manual()
    
    print("\n" + "=" * 50)
    print("🚀 Iniciando Backend FastAPI...")
    
    try:
        # Importar a aplicação
        from app.main import app
        
        print("✅ Aplicação FastAPI carregada!")
        print("🌐 API disponível em: http://localhost:8000")
        print("📊 GraphQL disponível em: http://localhost:8000/graphql")
        
        if streamlit_process:
            print("📊 Dashboard Streamlit disponível em: http://localhost:8501")
        
        print("\n🎯 Sistema Dover iniciado com sucesso!")
        print("📋 Serviços disponíveis:")
        print("  • Frontend React: http://localhost:3000")
        print("  • Backend FastAPI: http://localhost:8000")
        print("  • Dashboard Streamlit: http://localhost:8501")
        print("  • GraphQL Playground: http://localhost:8000/graphql")
        
        print("\n⚠️  Para parar o sistema, pressione Ctrl+C")
        
        # Iniciar o servidor FastAPI
        uvicorn.run(
            app,
            host="0.0.0.0",
            port=8000,
            log_level="info"
        )
        
    except KeyboardInterrupt:
        print("\n🛑 Parando sistema...")
        
        # Parar o Streamlit se estiver rodando
        if streamlit_process:
            print("🛑 Parando Streamlit...")
            streamlit_process.terminate()
            try:
                streamlit_process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                streamlit_process.kill()
            print("✅ Streamlit parado")
        
        print("✅ Sistema Dover parado com sucesso!")
        
    except Exception as e:
        print(f"❌ Erro ao iniciar o sistema: {e}")
        import traceback
        traceback.print_exc()
        
        # Parar o Streamlit em caso de erro
        if streamlit_process:
            streamlit_process.terminate()

if __name__ == "__main__":
    main()
