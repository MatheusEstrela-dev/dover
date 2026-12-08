"""
Gerenciador do Streamlit para inicialização automática
"""

import os
import sys
import subprocess
import threading
import time
import logging
from pathlib import Path
from typing import Optional

logger = logging.getLogger(__name__)


class StreamlitManager:
    """Gerencia a inicialização e parada do Streamlit"""
    
    def __init__(self):
        self.process: Optional[subprocess.Popen] = None
        self.thread: Optional[threading.Thread] = None
        self.is_running = False
        
    def start_streamlit(self, port: int = 8501, host: str = "0.0.0.0") -> bool:
        """
        Inicia o Streamlit em um processo separado
        
        Args:
            port: Porta para o Streamlit (padrão: 8501)
            host: Host para o Streamlit (padrão: 0.0.0.0)
            
        Returns:
            bool: True se iniciado com sucesso
        """
        if self.is_running:
            logger.warning("Streamlit já está rodando")
            return True
            
        try:
            # Caminho para o arquivo do dashboard
            dashboard_path = Path(__file__).parent.parent / "DASHBOARD" / "dash_projeto_dover.py"
            
            if not dashboard_path.exists():
                logger.error(f"Arquivo do dashboard não encontrado: {dashboard_path}")
                return False
            
            # Comando para iniciar o Streamlit
            cmd = [
                sys.executable, "-m", "streamlit", "run",
                str(dashboard_path),
                "--server.port", str(port),
                "--server.address", host,
                "--server.headless", "true",
                "--server.runOnSave", "false",
                "--server.enableCORS", "false",
                "--server.enableXsrfProtection", "false",
                "--logger.level", "warning"
            ]
            
            logger.info(f"Iniciando Streamlit: {' '.join(cmd)}")
            
            # Inicia o processo
            self.process = subprocess.Popen(
                cmd,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                text=True
            )
            
            # Inicia thread para monitorar o processo
            self.thread = threading.Thread(target=self._monitor_process, daemon=True)
            self.thread.start()
            
            self.is_running = True
            
            # Aguarda um pouco para verificar se iniciou corretamente
            time.sleep(2)
            
            if self.process.poll() is None:
                logger.info(f"✅ Streamlit iniciado com sucesso na porta {port}")
                logger.info(f"📊 Dashboard disponível em: http://{host}:{port}")
                return True
            else:
                logger.error("❌ Streamlit falhou ao iniciar")
                self.is_running = False
                return False
                
        except Exception as e:
            logger.error(f"Erro ao iniciar Streamlit: {e}")
            self.is_running = False
            return False
    
    def _monitor_process(self):
        """Monitora o processo do Streamlit"""
        if not self.process:
            return
            
        try:
            # Aguarda o processo terminar
            stdout, stderr = self.process.communicate()
            
            if stdout:
                logger.debug(f"Streamlit stdout: {stdout}")
            if stderr:
                logger.error(f"Streamlit stderr: {stderr}")
                
        except Exception as e:
            logger.error(f"Erro no monitoramento do Streamlit: {e}")
        finally:
            self.is_running = False
            logger.info("Streamlit parou de funcionar")
    
    def stop_streamlit(self):
        """Para o Streamlit"""
        if not self.is_running or not self.process:
            logger.info("Streamlit não está rodando")
            return
            
        try:
            logger.info("Parando Streamlit...")
            self.process.terminate()
            
            # Aguarda o processo terminar
            try:
                self.process.wait(timeout=10)
            except subprocess.TimeoutExpired:
                logger.warning("Streamlit não parou graciosamente, forçando...")
                self.process.kill()
                self.process.wait()
            
            self.is_running = False
            logger.info("✅ Streamlit parado com sucesso")
            
        except Exception as e:
            logger.error(f"Erro ao parar Streamlit: {e}")
    
    def restart_streamlit(self, port: int = 8501, host: str = "0.0.0.0"):
        """Reinicia o Streamlit"""
        logger.info("Reiniciando Streamlit...")
        self.stop_streamlit()
        time.sleep(1)
        return self.start_streamlit(port, host)
    
    def is_streamlit_running(self) -> bool:
        """Verifica se o Streamlit está rodando"""
        return self.is_running and self.process and self.process.poll() is None


# Instância global do gerenciador
streamlit_manager = StreamlitManager()
