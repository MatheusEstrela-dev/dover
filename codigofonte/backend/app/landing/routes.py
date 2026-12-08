"""
Rotas da Landing Page
Página inicial moderna e interativa
"""

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from datetime import datetime
from .themes import get_landing_html

router = APIRouter()


@router.get("/", response_class=HTMLResponse)
async def landing_page(request: Request):
    """Página inicial moderna e dinâmica da Dover API"""
    
    # Informações dinâmicas
    current_time = datetime.now().strftime("%H:%M:%S")
    current_date = datetime.now().strftime("%d/%m/%Y")
    
    # Dados da API para exibir
    api_info = {
        "version": "1.0.0",
        "status": "Operacional",
        "modules_count": 8,
        "last_update": current_time,
        "date": current_date
    }
    
    return get_landing_html(api_info)
