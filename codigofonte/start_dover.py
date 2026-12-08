#!/usr/bin/env python3
"""
🚀 Dover - Inicializador Principal
Inicia o sistema completo: Backend FastAPI + Streamlit Dashboard
"""

import sys
import os
from pathlib import Path

# Adicionar o diretório backend ao path
backend_path = Path(__file__).parent / "backend"
sys.path.insert(0, str(backend_path))

# Configurar ambiente
from dover_config import configure_environment
configure_environment()

def main():
    """Função principal para iniciar o Dover"""
    print("=" * 60)
    print("🚀 DOVER - Sistema de Gestão e Analytics")
    print("=" * 60)
    print()
    
    # Verificar dependências
    print("🔍 Verificando dependências...")
    
    # Verificar se o Streamlit está instalado
    try:
        import streamlit
        print(f"✅ Streamlit: {streamlit.__version__}")
    except ImportError:
        print("⚠️ Streamlit não encontrado, será instalado automaticamente...")
    
    # Verificar FastAPI
    try:
        import fastapi
        print(f"✅ FastAPI: {fastapi.__version__}")
    except ImportError:
        print("❌ FastAPI não encontrado. Execute: pip install -r backend/requirements.txt")
        return
    
    # Verificar uvicorn
    try:
        import uvicorn
        print(f"✅ Uvicorn: {uvicorn.__version__}")
    except ImportError:
        print("❌ Uvicorn não encontrado. Execute: pip install -r backend/requirements.txt")
        return
    
    print()
    print("🚀 Iniciando serviços...")
    print()
    
    try:
        # Mudar para o diretório backend para importar corretamente
        os.chdir(backend_path)
        
        # Importar e executar o script completo
        from start_dover_complete import main as start_complete
        start_complete()
        
    except KeyboardInterrupt:
        print("\n🛑 Sistema interrompido pelo usuário")
        print("✅ Dover finalizado com sucesso!")
        
    except Exception as e:
        print(f"\n❌ Erro ao iniciar o Dover: {e}")
        import traceback
        traceback.print_exc()

if __name__ == "__main__":
    main()
