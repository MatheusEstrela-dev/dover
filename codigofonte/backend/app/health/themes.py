"""
Temas visuais para as páginas de health check
"""

def get_dark_theme_html(general_status, backend_status, database_status, check_time):
    """Tema escuro moderno"""
    return f"""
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
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                background: #0f0f23;
                color: #e2e8f0;
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }}
            
            .container {{
                background: #1a1a2e;
                border-radius: 16px;
                padding: 32px;
                box-shadow: 0 25px 50px rgba(0, 0, 0, 0.5);
                border: 1px solid #2d3748;
                max-width: 480px;
                width: 100%;
            }}
            
            .header {{
                text-align: center;
                margin-bottom: 32px;
                border-bottom: 1px solid #2d3748;
                padding-bottom: 24px;
            }}
            
            .title {{
                font-size: 24px;
                font-weight: 700;
                color: #f7fafc;
                margin-bottom: 8px;
            }}
            
            .subtitle {{
                font-size: 14px;
                color: #a0aec0;
            }}
            
            .status-grid {{
                display: grid;
                gap: 16px;
                margin-bottom: 24px;
            }}
            
            .status-item {{
                background: #2d3748;
                border-radius: 12px;
                padding: 20px;
                border: 1px solid #4a5568;
                transition: all 0.2s ease;
            }}
            
            .status-item:hover {{
                border-color: #63b3ed;
                transform: translateY(-1px);
            }}
            
            .status-header {{
                display: flex;
                align-items: center;
                justify-content: space-between;
                margin-bottom: 8px;
            }}
            
            .status-name {{
                display: flex;
                align-items: center;
                gap: 12px;
                font-weight: 600;
                color: #f7fafc;
            }}
            
            .status-dot {{
                width: 8px;
                height: 8px;
                border-radius: 50%;
                flex-shrink: 0;
            }}
            
            .status-dot.healthy, .status-dot.connected {{
                background: #48bb78;
                box-shadow: 0 0 8px rgba(72, 187, 120, 0.6);
            }}
            
            .status-dot.error {{
                background: #f56565;
                box-shadow: 0 0 8px rgba(245, 101, 101, 0.6);
            }}
            
            .status-dot.degraded {{
                background: #ed8936;
                box-shadow: 0 0 8px rgba(237, 137, 54, 0.6);
            }}
            
            .status-badge {{
                font-size: 12px;
                font-weight: 600;
                padding: 4px 8px;
                border-radius: 6px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }}
            
            .status-badge.healthy, .status-badge.connected {{
                background: rgba(72, 187, 120, 0.2);
                color: #68d391;
            }}
            
            .status-badge.error {{
                background: rgba(245, 101, 101, 0.2);
                color: #fc8181;
            }}
            
            .status-badge.degraded {{
                background: rgba(237, 137, 54, 0.2);
                color: #f6ad55;
            }}
            
            .status-message {{
                font-size: 13px;
                color: #a0aec0;
                margin-top: 4px;
            }}
            
            .actions {{
                display: flex;
                gap: 12px;
                justify-content: center;
            }}
            
            .btn {{
                background: #4299e1;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s ease;
                display: flex;
                align-items: center;
                gap: 8px;
            }}
            
            .btn:hover {{
                background: #3182ce;
            }}
            
            .btn-secondary {{
                background: transparent;
                border: 1px solid #4a5568;
                color: #e2e8f0;
            }}
            
            .btn-secondary:hover {{
                background: #2d3748;
                border-color: #63b3ed;
            }}
            
            .footer {{
                margin-top: 24px;
                padding-top: 20px;
                border-top: 1px solid #2d3748;
                text-align: center;
                font-size: 12px;
                color: #718096;
            }}
            
            .footer a {{
                color: #63b3ed;
                text-decoration: none;
            }}
            
            .footer a:hover {{
                text-decoration: underline;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 class="title">Status dos Serviços</h1>
                <p class="subtitle">Última verificação: {check_time}</p>
            </div>
            
            <div class="status-grid">
                <div class="status-item">
                    <div class="status-header">
                        <div class="status-name">
                            <div class="status-dot {general_status}"></div>
                            Status Geral
                        </div>
                        <span class="status-badge {general_status}">
                            {"Healthy" if general_status == "healthy" else "Degraded"}
                        </span>
                    </div>
                </div>
                
                <div class="status-item">
                    <div class="status-header">
                        <div class="status-name">
                            <div class="status-dot {backend_status['status']}"></div>
                            Backend API
                        </div>
                        <span class="status-badge {backend_status['status']}">
                            {"Healthy" if backend_status['status'] == "healthy" else "Error"}
                        </span>
                    </div>
                    <div class="status-message">{backend_status['message']}</div>
                </div>
                
                <div class="status-item">
                    <div class="status-header">
                        <div class="status-name">
                            <div class="status-dot {database_status['status']}"></div>
                            MongoDB
                        </div>
                        <span class="status-badge {database_status['status']}">
                            {"Connected" if database_status['status'] == "connected" else "Error"}
                        </span>
                    </div>
                    <div class="status-message">{database_status['message']}</div>
                </div>
            </div>
            
            <div class="actions">
                <button class="btn" onclick="location.reload()">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Atualizar
                </button>
                <button class="btn btn-secondary" onclick="window.open('/health/json', '_blank')">
                    <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"/>
                    </svg>
                    JSON
                </button>
            </div>
            
            <div class="footer">
                <p><strong>Dover API v1.0.0</strong></p>
                <p>
                    <a href="/docs">Documentação</a> • 
                    <a href="/graphql">GraphQL</a> • 
                    <a href="/auth/admin-only">Admin</a>
                </p>
            </div>
        </div>
        
        <script>
            // Auto refresh a cada 30 segundos
            setInterval(() => location.reload(), 30000);
        </script>
    </body>
    </html>
    """


def get_light_theme_html(general_status, backend_status, database_status, check_time):
    """Tema claro minimalista"""
    return f"""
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
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                min-height: 100vh;
                display: flex;
                align-items: center;
                justify-content: center;
                padding: 20px;
            }}
            
            .container {{
                background: white;
                border-radius: 20px;
                padding: 40px;
                box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
                max-width: 500px;
                width: 100%;
            }}
            
            .header {{
                text-align: center;
                margin-bottom: 40px;
            }}
            
            .title {{
                font-size: 32px;
                font-weight: 800;
                color: #2d3748;
                margin-bottom: 8px;
            }}
            
            .subtitle {{
                color: #718096;
                font-size: 16px;
            }}
            
            .status-list {{
                space-y: 20px;
            }}
            
            .status-row {{
                display: flex;
                align-items: center;
                justify-content: space-between;
                padding: 24px;
                background: #f7fafc;
                border-radius: 16px;
                margin-bottom: 16px;
                border: 2px solid transparent;
                transition: all 0.3s ease;
            }}
            
            .status-row:hover {{
                border-color: #e2e8f0;
                transform: translateY(-2px);
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
            }}
            
            .status-info {{
                display: flex;
                align-items: center;
                gap: 16px;
            }}
            
            .status-icon {{
                width: 16px;
                height: 16px;
                border-radius: 50%;
                flex-shrink: 0;
            }}
            
            .status-icon.healthy, .status-icon.connected {{
                background: #48bb78;
            }}
            
            .status-icon.error {{
                background: #f56565;
            }}
            
            .status-icon.degraded {{
                background: #ed8936;
            }}
            
            .status-details {{
                flex: 1;
            }}
            
            .status-title {{
                font-size: 18px;
                font-weight: 600;
                color: #2d3748;
                margin-bottom: 4px;
            }}
            
            .status-desc {{
                font-size: 14px;
                color: #718096;
            }}
            
            .status-value {{
                font-size: 14px;
                font-weight: 700;
                padding: 8px 16px;
                border-radius: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
            }}
            
            .status-value.healthy, .status-value.connected {{
                background: #c6f6d5;
                color: #22543d;
            }}
            
            .status-value.error {{
                background: #fed7d7;
                color: #742a2a;
            }}
            
            .status-value.degraded {{
                background: #feebc8;
                color: #7b341e;
            }}
            
            .refresh-section {{
                margin-top: 32px;
                text-align: center;
            }}
            
            .refresh-btn {{
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                color: white;
                border: none;
                padding: 16px 32px;
                border-radius: 12px;
                font-size: 16px;
                font-weight: 600;
                cursor: pointer;
                transition: all 0.3s ease;
                box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
            }}
            
            .refresh-btn:hover {{
                transform: translateY(-2px);
                box-shadow: 0 8px 25px rgba(102, 126, 234, 0.6);
            }}
            
            .footer {{
                margin-top: 32px;
                text-align: center;
                padding-top: 24px;
                border-top: 1px solid #e2e8f0;
                color: #718096;
                font-size: 14px;
            }}
            
            .footer a {{
                color: #667eea;
                text-decoration: none;
                font-weight: 500;
            }}
            
            .footer a:hover {{
                text-decoration: underline;
            }}
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1 class="title">Status dos Serviços</h1>
                <p class="subtitle">Verificação em tempo real • {check_time}</p>
            </div>
            
            <div class="status-list">
                <div class="status-row">
                    <div class="status-info">
                        <div class="status-icon {general_status}"></div>
                        <div class="status-details">
                            <div class="status-title">Status Geral do Sistema</div>
                            <div class="status-desc">Todos os serviços monitorados</div>
                        </div>
                    </div>
                    <span class="status-value {general_status}">
                        {"Operacional" if general_status == "healthy" else "Degradado"}
                    </span>
                </div>
                
                <div class="status-row">
                    <div class="status-info">
                        <div class="status-icon {backend_status['status']}"></div>
                        <div class="status-details">
                            <div class="status-title">API Backend</div>
                            <div class="status-desc">{backend_status['message']}</div>
                        </div>
                    </div>
                    <span class="status-value {backend_status['status']}">
                        {"Ativo" if backend_status['status'] == "healthy" else "Erro"}
                    </span>
                </div>
                
                <div class="status-row">
                    <div class="status-info">
                        <div class="status-icon {database_status['status']}"></div>
                        <div class="status-details">
                            <div class="status-title">Base de Dados</div>
                            <div class="status-desc">{database_status['message']}</div>
                        </div>
                    </div>
                    <span class="status-value {database_status['status']}">
                        {"Conectado" if database_status['status'] == "connected" else "Erro"}
                    </span>
                </div>
            </div>
            
            <div class="refresh-section">
                <button class="refresh-btn" onclick="location.reload()">
                    🔄 Atualizar Status
                </button>
            </div>
            
            <div class="footer">
                <p><strong>Dover API</strong> • Versão 1.0.0</p>
                <p>
                    <a href="/docs">API Docs</a> | 
                    <a href="/graphql">GraphQL</a> | 
                    <a href="/health/json">JSON</a>
                </p>
            </div>
        </div>
    </body>
    </html>
    """
