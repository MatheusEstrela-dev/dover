#!/usr/bin/env python3
"""
Teste simples do Streamlit
"""
import subprocess
import sys
import time

def test_streamlit():
    """Testa o Streamlit com o dashboard Dover"""
    
    print("Testando Streamlit Dashboard...")
    
    # Comando para executar o Streamlit
    cmd = [
        sys.executable, "-m", "streamlit", "run",
        "DASHBOARD/dash_projeto_dover.py",
        "--server.port", "8501",
        "--server.headless", "true"
    ]
    
    try:
        print("Iniciando Streamlit...")
        process = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
        
        # Aguardar um pouco
        time.sleep(5)
        
        if process.poll() is None:
            print("Streamlit iniciado com sucesso!")
            print("Dashboard disponivel em: http://localhost:8501")
            
            # Parar o processo
            process.terminate()
            process.wait()
            print("Teste concluido.")
            return True
        else:
            stdout, stderr = process.communicate()
            print("Erro ao iniciar:")
            print("STDOUT:", stdout)
            print("STDERR:", stderr)
            return False
            
    except Exception as e:
        print(f"Erro: {e}")
        return False

if __name__ == "__main__":
    test_streamlit()
