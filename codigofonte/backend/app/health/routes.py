"""
Rotas do sistema de Health Check
"""

from fastapi import APIRouter, Request
from fastapi.responses import HTMLResponse
from datetime import datetime
from .health import check_database_status, check_backend_status, determine_general_status
from .themes import get_dark_theme_html, get_light_theme_html

router = APIRouter()


@router.get("/health", response_class=HTMLResponse)
async def health_check_visual(request: Request):
    """Endpoint de health check com interface visual moderna (tema padrão)"""
    
    # Verifica status de todos os serviços
    database_status = await check_database_status()
    backend_status = await check_backend_status()
    general_status = determine_general_status(database_status, backend_status)
    
    # Timestamp da verificação
    check_time = datetime.now().strftime("%H:%M:%S")
    
    html_content = f"""
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Status dos Serviços - Dover API</title>
        <style>
            * {{
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }}
            
            body {{
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                background: linear-gradient(135deg, #1e3a5f 0%, #2d4a66 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                color: white;
            }}
            
            .container {{
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(10px);
                border-radius: 20px;
                padding: 40px;
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
                border: 1px solid rgba(255, 255, 255, 0.2);
                max-width: 500px;
                width: 90%;
                text-align: center;
            }}
            
            .header {{
                margin-bottom: 30px;
            }}
            
            .title {{
                font-size: 28px;
                font-weight: 700;
                margin-bottom: 10px;
                color: #ffffff;
            }}
            
            .subtitle {{
                font-size: 14px;
                color: rgba(255, 255, 255, 0.7);
                margin-bottom: 5px;
            }}
            
            .timestamp {{
                font-size: 12px;
                color: rgba(255, 255, 255, 0.5);
            }}
            
            .status-card {{
                background: rgba(255, 255, 255, 0.1);
                border-radius: 12px;
                padding: 20px;
                margin: 15px 0;
                display: flex;
                align-items: center;
                justify-content: space-between;
                border: 1px solid rgba(255, 255, 255, 0.1);
                transition: all 0.3s ease;
            }}
            
            .status-card:hover {{
                transform: translateY(-2px);
                box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
            }}
            
            .status-info {{
                display: flex;
                align-items: center;
                gap: 15px;
            }}
            
            .status-icon {{
                width: 12px;
                height: 12px;
                border-radius: 50%;
                flex-shrink: 0;
            }}
            
            .status-icon.healthy {{
                background: #10b981;
                box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
            }}
            
            .status-icon.connected {{
                background: #10b981;
                box-shadow: 0 0 10px rgba(16, 185, 129, 0.5);
            }}
            
            .status-icon.error {{
                background: #ef4444;
                box-shadow: 0 0 10px rgba(239, 68, 68, 0.5);
            }}
            
            .status-icon.degraded {{
                background: #f59e0b;
                box-shadow: 0 0 10px rgba(245, 158, 11, 0.5);
            }}
            
            .status-label {{
                font-size: 16px;
                font-weight: 500;
                color: #ffffff;
            }}
            
            .status-value {{
                font-size: 14px;
                font-weight: 600;
                padding: 6px 12px;
                border-radius: 20px;
                background: rgba(255, 255, 255, 0.1);
            }}
            
            .status-value.healthy {{
                color: #10b981;
                background: rgba(16, 185, 129, 0.2);
            }}
            
            .status-value.connected {{
                color: #10b981;
                background: rgba(16, 185, 129, 0.2);
            }}
            
            .status-value.error {{
                color: #ef4444;
                background: rgba(239, 68, 68, 0.2);
            }}
            
            .status-value.degraded {{
                color: #f59e0b;
                background: rgba(245, 158, 11, 0.2);
            }}
            
            .refresh-btn {{
                background: #3b82f6;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.3s ease;
                margin-top: 20px;
                display: inline-flex;
                align-items: center;
                gap: 8px;
            }}
            
            .refresh-btn:hover {{
                background: #2563eb;
                transform: translateY(-1px);
            }}
            
            .refresh-icon {{
                width: 16px;
                height: 16px;
            }}
            
            .details {{
                font-size: 12px;
                color: rgba(255, 255, 255, 0.6);
                margin-top: 5px;
            }}
            
            .api-info {{
                margin-top: 30px;
                padding-top: 20px;
                border-top: 1px solid rgba(255, 255, 255, 0.1);
                font-size: 12px;
                color: rgba(255, 255, 255, 0.5);
            }}
            
            .api-info a {{
                color: #60a5fa;
                text-decoration: none;
            }}
            
            .api-info a:hover {{
                text-decoration: underline;
            }}
            
            @keyframes pulse {{
                0%, 100% {{ opacity: 1; }}
                50% {{ opacity: 0.5; }}
            }}
            
            .status-icon.error {{
                animation: pulse 2s infinite;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 class="title">Status dos Serviços</h1>
                <p class="subtitle">Verificado em: {check_time}</p>
            </div>
            
            <div class="status-card">
                <div class="status-info">
                    <div class="status-icon {general_status}"></div>
                    <span class="status-label">Status Geral</span>
                </div>
                <span class="status-value {general_status}">
                    {"Healthy" if general_status == "healthy" else "Degraded"}
                </span>
            </div>
            
            <div class="status-card">
                <div class="status-info">
                    <div class="status-icon {backend_status['status']}"></div>
                    <div>
                        <div class="status-label">Serviço Backend</div>
                        <div class="details">{backend_status['message']}</div>
                    </div>
                </div>
                <span class="status-value {backend_status['status']}">
                    {"Healthy" if backend_status['status'] == "healthy" else "Error"}
                </span>
            </div>
            
            <div class="status-card">
                <div class="status-info">
                    <div class="status-icon {database_status['status']}"></div>
                    <div>
                        <div class="status-label">Banco de Dados</div>
                        <div class="details">{database_status['message']}</div>
                    </div>
                </div>
                <span class="status-value {database_status['status']}">
                    {"Connected" if database_status['status'] == "connected" else "Error"}
                </span>
            </div>
            
            <button class="refresh-btn" onclick="location.reload()">
                <svg class="refresh-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Atualizar Agora
            </button>
            
            <div class="api-info">
                <p><strong>Dover API v1.0.0</strong></p>
                <p>
                    <a href="/docs" target="_blank">Documentação</a> | 
                    <a href="/graphql" target="_blank">GraphQL</a> | 
                    <a href="/auth/admin-only" target="_blank">Admin</a>
                </p>
            </div>
        </div>
        
        <script>
            // Auto-refresh a cada 30 segundos
            setTimeout(() => {{
                location.reload();
            }}, 30000);
            
            // Adiciona efeito de loading no botão
            document.querySelector('.refresh-btn').addEventListener('click', function() {{
                this.style.opacity = '0.7';
                this.innerHTML = '<span>Atualizando...</span>';
            }});
        </script>
    </body>
    </html>
    """
    
    return html_content


@router.get("/health/dark", response_class=HTMLResponse)
async def health_check_dark_theme(request: Request):
    """Endpoint de health check com tema escuro"""
    database_status = await check_database_status()
    backend_status = await check_backend_status()
    general_status = determine_general_status(database_status, backend_status)
    check_time = datetime.now().strftime("%H:%M:%S")
    
    return get_dark_theme_html(general_status, backend_status, database_status, check_time)


@router.get("/health/light", response_class=HTMLResponse)
async def health_check_light_theme(request: Request):
    """Endpoint de health check com tema claro"""
    database_status = await check_database_status()
    backend_status = await check_backend_status()
    general_status = determine_general_status(database_status, backend_status)
    check_time = datetime.now().strftime("%H:%M:%S")
    
    return get_light_theme_html(general_status, backend_status, database_status, check_time)


@router.get("/health/json")
async def health_check_json():
    """Endpoint de health check em formato JSON"""
    database_status = await check_database_status()
    backend_status = await check_backend_status()
    general_status = determine_general_status(database_status, backend_status)
    
    return {
        "timestamp": datetime.now().isoformat(),
        "status": general_status,
        "services": {
            "backend": backend_status,
            "database": database_status
        },
        "version": "1.0.0",
        "uptime": "operational"
    }
