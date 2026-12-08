"""
Rotas para controle do Streamlit Dashboard
"""

from fastapi import APIRouter, HTTPException, Depends
from app.auth.auth import require_admin
from app.models import User
from app.streamlit_manager import streamlit_manager

router = APIRouter(prefix="/streamlit", tags=["Streamlit Dashboard"])


@router.get("/status")
async def streamlit_status(current_user: User = Depends(require_admin)):
    """Verifica o status do Streamlit"""
    is_running = streamlit_manager.is_streamlit_running()
    
    return {
        "status": "running" if is_running else "stopped",
        "is_running": is_running,
        "message": "Streamlit está rodando" if is_running else "Streamlit está parado"
    }


@router.post("/start")
async def start_streamlit(current_user: User = Depends(require_admin)):
    """Inicia o Streamlit Dashboard"""
    if streamlit_manager.is_streamlit_running():
        return {
            "status": "already_running",
            "message": "Streamlit já está rodando",
            "dashboard_url": "http://localhost:8501"
        }
    
    success = streamlit_manager.start_streamlit()
    
    if success:
        return {
            "status": "started",
            "message": "Streamlit iniciado com sucesso",
            "dashboard_url": "http://localhost:8501"
        }
    else:
        raise HTTPException(
            status_code=500,
            detail="Falha ao iniciar o Streamlit Dashboard"
        )


@router.post("/stop")
async def stop_streamlit(current_user: User = Depends(require_admin)):
    """Para o Streamlit Dashboard"""
    if not streamlit_manager.is_streamlit_running():
        return {
            "status": "already_stopped",
            "message": "Streamlit já está parado"
        }
    
    streamlit_manager.stop_streamlit()
    
    return {
        "status": "stopped",
        "message": "Streamlit parado com sucesso"
    }


@router.post("/restart")
async def restart_streamlit(current_user: User = Depends(require_admin)):
    """Reinicia o Streamlit Dashboard"""
    success = streamlit_manager.restart_streamlit()
    
    if success:
        return {
            "status": "restarted",
            "message": "Streamlit reiniciado com sucesso",
            "dashboard_url": "http://localhost:8501"
        }
    else:
        raise HTTPException(
            status_code=500,
            detail="Falha ao reiniciar o Streamlit Dashboard"
        )


@router.get("/info")
async def streamlit_info():
    """Informações sobre o Streamlit Dashboard (público)"""
    is_running = streamlit_manager.is_streamlit_running()
    
    return {
        "name": "Dover Dashboard",
        "description": "Dashboard analítico do projeto Dover",
        "status": "running" if is_running else "stopped",
        "dashboard_url": "http://localhost:8501" if is_running else None,
        "features": [
            "Análise de pedidos",
            "Gráficos interativos", 
            "Métricas em tempo real",
            "Relatórios personalizados"
        ]
    }
