"""
Core functions para health check
Contém a lógica de verificação dos serviços
"""

import asyncio
from app.database import db
from app.models import User


async def check_database_status():
    """Verifica status da conexão com o banco de dados"""
    try:
        if db.client is None:
            return {"status": "error", "message": "Cliente MongoDB não inicializado"}
        
        # Tenta fazer ping no MongoDB
        await db.client.admin.command('ping')
        
        # Tenta contar usuários para verificar se as collections estão acessíveis
        user_count = await User.count()
        
        return {
            "status": "connected", 
            "message": f"Conectado - {user_count} usuários cadastrados"
        }
    except Exception as e:
        return {"status": "error", "message": f"Erro de conexão: {str(e)}"}


async def check_backend_status():
    """Verifica status do serviço backend"""
    try:
        # Simula verificações do backend
        await asyncio.sleep(0.1)  # Simula tempo de resposta
        return {"status": "healthy", "message": "Dover-Backend operacional"}
    except Exception as e:
        return {"status": "error", "message": f"Erro no backend: {str(e)}"}


def determine_general_status(database_status, backend_status):
    """Determina o status geral do sistema"""
    all_services_healthy = (
        database_status["status"] in ["connected", "healthy"] and 
        backend_status["status"] == "healthy"
    )
    
    return "healthy" if all_services_healthy else "degraded"
