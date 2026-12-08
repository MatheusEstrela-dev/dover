#!/usr/bin/env python3
"""
Script de teste para verificar se a integração Streamlit está funcionando
"""

import subprocess
import sys
import time
import requests
from pathlib import Path

def test_streamlit_installation():
    """Testa se o Streamlit está instalado"""
    try:
        import streamlit
        print(f"✅ Streamlit instalado: {streamlit.__version__}")
        return True
    except ImportError:
        print("❌ Streamlit não instalado")
        return False

def test_dashboard_file():
    """Verifica se o arquivo do dashboard existe"""
    dashboard_path = Path("codigofonte/backend/DASHBOARD/dash_projeto_dover.py")
    if dashboard_path.exists():
        print(f"✅ Dashboard encontrado: {dashboard_path}")
        return True
    else:
        print(f"❌ Dashboard não encontrado: {dashboard_path}")
        return False

def test_streamlit_run():
    """Testa se o Streamlit pode ser executado"""
    dashboard_path = Path("codigofonte/backend/DASHBOARD/dash_projeto_dover.py")
    
    if not dashboard_path.exists():
        print("❌ Dashboard não encontrado")
        return False
    
    cmd = [
        sys.executable, "-m", "streamlit", "run",
        str(dashboard_path),
        "--server.port", "8502",  # Porta alternativa para teste
        "--server.headless", "true",
        "--server.runOnSave", "false"
    ]
    
    try:
        print("🔄 Testando execução do Streamlit...")
        process = subprocess.Popen(
            cmd,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            text=True,
            cwd="codigofonte/backend"
        )
        
        # Aguardar inicialização
        time.sleep(5)
        
        # Verificar se o processo ainda está rodando
        if process.poll() is None:
            print("✅ Streamlit iniciado com sucesso!")
            
            # Tentar acessar a URL
            try:
                response = requests.get("http://localhost:8502", timeout=5)
                if response.status_code == 200:
                    print("✅ Dashboard acessível via HTTP")
                else:
                    print(f"⚠️ Dashboard responde com status: {response.status_code}")
            except requests.exceptions.RequestException as e:
                print(f"⚠️ Erro ao acessar dashboard: {e}")
            
            # Parar o processo
            process.terminate()
            process.wait(timeout=5)
            print("✅ Teste concluído, Streamlit parado")
            return True
        else:
            stdout, stderr = process.communicate()
            print("❌ Streamlit falhou ao iniciar")
            print(f"STDOUT: {stdout}")
            print(f"STDERR: {stderr}")
            return False
            
    except Exception as e:
        print(f"❌ Erro no teste: {e}")
        return False

def main():
    """Executa todos os testes"""
    print("🧪 Testando Integração Streamlit - Dover")
    print("=" * 50)
    
    tests = [
        ("Instalação do Streamlit", test_streamlit_installation),
        ("Arquivo do Dashboard", test_dashboard_file),
        ("Execução do Streamlit", test_streamlit_run)
    ]
    
    results = []
    
    for test_name, test_func in tests:
        print(f"\n🔍 {test_name}...")
        try:
            result = test_func()
            results.append(result)
        except Exception as e:
            print(f"❌ Erro no teste {test_name}: {e}")
            results.append(False)
    
    print("\n" + "=" * 50)
    print("📊 Resumo dos Testes:")
    
    for i, (test_name, _) in enumerate(tests):
        status = "✅ PASSOU" if results[i] else "❌ FALHOU"
        print(f"  {test_name}: {status}")
    
    success_rate = sum(results) / len(results) * 100
    print(f"\n🎯 Taxa de Sucesso: {success_rate:.0f}%")
    
    if all(results):
        print("🎉 Todos os testes passaram! Streamlit está pronto para usar.")
        print("\n💡 Para iniciar o sistema completo:")
        print("   python codigofonte/start_dover.py")
    else:
        print("⚠️ Alguns testes falharam. Verifique as dependências e configuração.")

if __name__ == "__main__":
    main()
