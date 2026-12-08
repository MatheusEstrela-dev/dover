#!/usr/bin/env python3
"""
Script para executar os testes unitários do sistema Dover
"""

import sys
import subprocess
import os
from pathlib import Path

def main():
    """Função principal para executar os testes"""
    # Garantir que estamos no diretório correto
    backend_dir = Path(__file__).parent
    os.chdir(backend_dir)
    
    print("🧪 Executando Testes Unitários - Sistema Dover")
    print("=" * 50)
    
    try:
        # Verificar se as dependências estão instaladas
        print("📦 Verificando dependências de teste...")
        result = subprocess.run([
            "uv", "sync", "--extra", "test"
        ], capture_output=True, text=True, check=True)
        print("✅ Dependências verificadas!")
        
        # Executar os testes
        print("\n🔍 Executando testes...")
        cmd = [
            "uv", "run", "pytest", 
            "test/", 
            "-v", 
            "--tb=short",
            "--disable-warnings"
        ]
        
        # Adicionar argumentos da linha de comando se fornecidos
        if len(sys.argv) > 1:
            cmd.extend(sys.argv[1:])
        
        result = subprocess.run(cmd, check=False)
        
        if result.returncode == 0:
            print("\n✅ Todos os testes passaram!")
        else:
            print(f"\n❌ Alguns testes falharam (código: {result.returncode})")
        
        return result.returncode
        
    except subprocess.CalledProcessError as e:
        print(f"❌ Erro ao executar comando: {e}")
        if e.stdout:
            print(f"STDOUT: {e.stdout}")
        if e.stderr:
            print(f"STDERR: {e.stderr}")
        return 1
    except FileNotFoundError:
        print("❌ UV não encontrado. Instale com: curl -LsSf https://astral.sh/uv/install.sh | sh")
        return 1
    except Exception as e:
        print(f"❌ Erro inesperado: {e}")
        return 1

if __name__ == "__main__":
    sys.exit(main())
