"""
Módulo de Health Check e Monitoramento
Sistema de verificação de status dos serviços com interface visual
"""

from .health import (
    check_database_status,
    check_backend_status
)

from .routes import router as health_router

from .themes import (
    get_dark_theme_html,
    get_light_theme_html
)

__all__ = [
    # Core functions
    "check_database_status",
    "check_backend_status",
    
    # Router
    "health_router",
    
    # Themes
    "get_dark_theme_html",
    "get_light_theme_html"
]
