"""
Temas visuais para a Landing Page
"""

def get_landing_html(api_info):
    """Landing page moderna com animações e design responsivo"""
    return f"""
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Dover API - Plataforma de E-commerce</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" rel="stylesheet">
        
        <style>
            :root {{
                --primary: #3b4fdb;
                --primary-dark: #2d3db8;
                --secondary: #4c5fd8;
                --accent: #6b73ff;
                --success: #48bb78;
                --warning: #ed8936;
                --error: #f56565;
                --dark: #0f1629;
                --navy: #1a2040;
                --navy-light: #2a3458;
                --navy-lighter: #3a4470;
                --purple: #4c5fd8;
                --purple-light: #6b73ff;
                --gray-50: #f8fafc;
                --gray-100: #f1f5f9;
                --gray-200: #e2e8f0;
                --gray-300: #cbd5e0;
                --gray-400: #94a3b8;
                --gray-500: #64748b;
                --gray-600: #475569;
                --gray-700: #334155;
                --gray-800: #1e293b;
                --gray-900: #0f172a;
                --white: #ffffff;
            }}
            
            * {{
                margin: 0;
                padding: 0;
                box-sizing: border-box;
            }}
            
            body {{
                font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
                background: linear-gradient(135deg, var(--dark) 0%, var(--navy) 50%, var(--purple) 100%);
                min-height: 100vh;
                color: var(--white);
                overflow-x: hidden;
                padding-top: 120px;
            }}
            
            /* Animated Background */
            .bg-animation {{
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                z-index: -100;
                opacity: 0.1;
                pointer-events: none;
            }}
            
            .bg-animation::before {{
                content: '';
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="20" cy="20" r="2" fill="white"><animate attributeName="opacity" values="0;1;0" dur="3s" repeatCount="indefinite"/></circle><circle cx="80" cy="40" r="3" fill="white"><animate attributeName="opacity" values="0;1;0" dur="4s" repeatCount="indefinite" begin="1s"/></circle><circle cx="40" cy="80" r="1.5" fill="white"><animate attributeName="opacity" values="0;1;0" dur="5s" repeatCount="indefinite" begin="2s"/></circle></svg>') repeat;
                animation: float 20s ease-in-out infinite;
            }}
            
            @keyframes float {{
                0%, 100% {{ transform: translateY(0px); }}
                50% {{ transform: translateY(-20px); }}
            }}
            
            /* Container */
            .container {{
                max-width: 1200px;
                margin: 0 auto;
                padding: 0 20px;
            }}
            
            /* Header */
            .header {{
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                background: rgba(15, 22, 41, 0.95);
                backdrop-filter: blur(20px);
                border-bottom: 1px solid rgba(107, 115, 255, 0.2);
                padding: 20px 0;
                text-align: center;
                z-index: 1000;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
            }}
            
            .logo {{
                font-size: 2.5rem;
                font-weight: 900;
                margin: 0;
                color: #FFFFFF !important;
                letter-spacing: -1px;
                line-height: 1.2;
                position: relative;
                text-align: center;
                display: inline-block;
                z-index: 1001 !important;
                animation: logoGlow 3s ease-in-out infinite alternate;
                text-shadow: 
                    0 0 10px rgba(255, 255, 255, 0.8),
                    0 0 20px rgba(107, 115, 255, 0.6), 
                    0 0 40px rgba(107, 115, 255, 0.4);
                background: none !important;
                -webkit-text-fill-color: #FFFFFF !important;
                pointer-events: auto;
            }}
            
            @keyframes logoGlow {{
                0% {{ 
                    filter: drop-shadow(0 0 10px rgba(107, 115, 255, 0.4));
                    transform: scale(1);
                    text-shadow: 
                        0 0 10px rgba(255, 255, 255, 0.8),
                        0 0 20px rgba(107, 115, 255, 0.6), 
                        0 0 40px rgba(107, 115, 255, 0.4);
                }}
                50% {{ 
                    filter: drop-shadow(0 0 20px rgba(107, 115, 255, 0.8));
                    transform: scale(1.01);
                    text-shadow: 
                        0 0 15px rgba(255, 255, 255, 1),
                        0 0 30px rgba(107, 115, 255, 0.8), 
                        0 0 50px rgba(107, 115, 255, 0.6);
                }}
                100% {{ 
                    filter: drop-shadow(0 0 10px rgba(107, 115, 255, 0.4));
                    transform: scale(1);
                    text-shadow: 
                        0 0 10px rgba(255, 255, 255, 0.8),
                        0 0 20px rgba(107, 115, 255, 0.6), 
                        0 0 40px rgba(107, 115, 255, 0.4);
                }}
            }}
            
            
            .status-badge {{
                display: inline-flex;
                align-items: center;
                gap: 8px;
                background: rgba(255, 255, 255, 0.1);
                backdrop-filter: blur(10px);
                padding: 8px 16px;
                border-radius: 50px;
                border: 1px solid rgba(255, 255, 255, 0.2);
                font-size: 0.875rem;
                font-weight: 500;
            }}
            
            .status-dot {{
                width: 8px;
                height: 8px;
                background: var(--success);
                border-radius: 50%;
                animation: pulse 2s infinite;
            }}
            
            @keyframes pulse {{
                0% {{ box-shadow: 0 0 0 0 rgba(72, 187, 120, 0.7); }}
                70% {{ box-shadow: 0 0 0 10px rgba(72, 187, 120, 0); }}
                100% {{ box-shadow: 0 0 0 0 rgba(72, 187, 120, 0); }}
            }}
            
            /* Main Content */
            .main-content {{
                padding: 20px 0;
                position: relative;
                z-index: 1;
            }}
            
            .hero-section {{
                text-align: center;
                padding: 40px 20px;
                max-width: 1000px;
                margin: 0 auto 60px auto;
            }}
            
            .tagline {{
                font-size: 1.5rem;
                color: rgba(255, 255, 255, 0.9);
                margin-bottom: 2rem;
                font-weight: 400;
            }}
            
            /* Quick Actions */
            .quick-actions {{
                display: flex;
                flex-wrap: wrap;
                gap: 1rem;
                justify-content: center;
                margin: 3rem auto 0 auto;
                padding: 2rem;
                background: rgba(26, 32, 64, 0.3);
                backdrop-filter: blur(10px);
                border-radius: 20px;
                border: 1px solid rgba(107, 115, 255, 0.15);
                max-width: 800px;
            }}
            
            /* Stats Section */
            .stats {{
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                gap: 2rem;
                margin: 80px auto 60px auto;
                padding: 0 20px;
                max-width: 1200px;
            }}
            
            .stat-card {{
                background: rgba(42, 52, 88, 0.4);
                backdrop-filter: blur(10px);
                border-radius: 20px;
                padding: 2rem;
                border: 1px solid rgba(107, 115, 255, 0.2);
                text-align: center;
                transition: all 0.3s ease;
                position: relative;
                overflow: hidden;
            }}
            
            .stat-card::before {{
                content: '';
                position: absolute;
                top: 0;
                left: -100%;
                width: 100%;
                height: 100%;
                background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.1), transparent);
                transition: left 0.5s;
            }}
            
            .stat-card:hover {{
                transform: translateY(-5px);
                box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
            }}
            
            .stat-card:hover::before {{
                left: 100%;
            }}
            
            .stat-number {{
                font-size: 2.5rem;
                font-weight: 700;
                color: var(--purple-light);
                margin-bottom: 0.5rem;
            }}
            
            .stat-label {{
                font-size: 0.875rem;
                color: rgba(255, 255, 255, 0.8);
                font-weight: 500;
            }}
            
            /* Features Grid */
            .features {{
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                gap: 2rem;
                margin: 60px auto;
                padding: 0 20px;
                max-width: 1200px;
            }}
            
            .feature-card {{
                background: rgba(26, 32, 64, 0.3);
                backdrop-filter: blur(10px);
                border-radius: 16px;
                padding: 2rem;
                border: 1px solid rgba(107, 115, 255, 0.15);
                transition: all 0.3s ease;
            }}
            
            .feature-card:hover {{
                background: rgba(255, 255, 255, 0.1);
                transform: translateY(-2px);
            }}
            
            .feature-icon {{
                width: 48px;
                height: 48px;
                background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-bottom: 1rem;
                font-size: 1.5rem;
            }}
            
            .feature-title {{
                font-size: 1.25rem;
                font-weight: 600;
                margin-bottom: 0.5rem;
                color: var(--white);
            }}
            
            .feature-description {{
                font-size: 0.875rem;
                color: rgba(255, 255, 255, 0.7);
                line-height: 1.6;
            }}
            
            
            .btn {{
                display: inline-flex;
                align-items: center;
                gap: 10px;
                padding: 16px 32px;
                border-radius: 16px;
                text-decoration: none;
                font-weight: 600;
                font-size: 1rem;
                transition: all 0.3s ease;
                border: none;
                cursor: pointer;
                position: relative;
                overflow: hidden;
                min-width: 200px;
                justify-content: center;
                box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
            }}
            
            .btn-primary {{
                background: linear-gradient(135deg, var(--primary) 0%, var(--purple-light) 100%);
                color: var(--white);
                box-shadow: 0 8px 30px rgba(59, 79, 219, 0.4);
                border: 2px solid transparent;
            }}
            
            .btn-primary:hover {{
                transform: translateY(-3px);
                box-shadow: 0 12px 40px rgba(59, 79, 219, 0.6);
                background: linear-gradient(135deg, var(--primary-dark) 0%, var(--purple) 100%);
            }}
            
            .btn-secondary {{
                background: rgba(107, 115, 255, 0.15);
                color: var(--white);
                border: 2px solid rgba(107, 115, 255, 0.3);
                backdrop-filter: blur(15px);
            }}
            
            .btn-secondary:hover {{
                background: rgba(107, 115, 255, 0.25);
                border-color: rgba(107, 115, 255, 0.5);
                transform: translateY(-3px);
                box-shadow: 0 8px 25px rgba(107, 115, 255, 0.3);
            }}
            
            
            /* Responsive */
            @media (max-width: 1024px) and (min-width: 769px) {{
                .logo {{
                    font-size: 4rem;
                }}
            }}
            
            @media (max-width: 768px) {{
                .logo {{
                    font-size: 2rem !important;
                    letter-spacing: -1px;
                }}
                
                .header {{
                    padding: 15px 0;
                }}
                
                .tagline {{
                    font-size: 1.2rem;
                }}
                
                body {{
                    padding-top: 90px;
                }}
                
                .hero-section {{
                    padding: 30px 15px;
                    margin-bottom: 40px;
                }}
                
                .stats {{
                    margin: 50px auto 40px auto;
                    padding: 0 15px;
                }}
                
                .features {{
                    margin: 40px auto;
                    padding: 0 15px;
                }}
                
                .stats {{
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1rem;
                }}
                
                .features {{
                    grid-template-columns: 1fr;
                }}
                
                .quick-actions {{
                    flex-direction: column;
                    align-items: center;
                    padding: 1.5rem 1rem;
                    gap: 1rem;
                    margin-top: 2rem;
                }}
                
                .quick-actions .btn {{
                    min-width: 280px;
                    padding: 14px 24px;
                }}
            }}
            
            /* Loading Animation */
            .loading {{
                display: inline-block;
                width: 20px;
                height: 20px;
                border: 2px solid rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                border-top-color: var(--white);
                animation: spin 1s ease-in-out infinite;
            }}
            
            @keyframes spin {{
                to {{ transform: rotate(360deg); }}
            }}
        </style>
    </head>
    <body>
        <div class="bg-animation"></div>
        
        <!-- Header Fixo -->
        <header class="header">
            <div class="container">
                <h1 class="logo">Dover ERP</h1>
            </div>
        </header>
        
        <!-- Conteúdo Principal -->
        <main class="main-content">
            <div class="container">
                <!-- Hero Section -->
                <div class="hero-section">
                    <p class="tagline">Sistema ERP Completo com GraphQL</p>
                    <div class="status-badge">
                        <div class="status-dot"></div>
                        <span>Sistema {api_info['status']} • Atualizado às {api_info['last_update']}</span>
                    </div>
                    
                    <!-- Quick Access Buttons -->
                    <div class="quick-actions">
                        <a href="/docs" class="btn btn-primary">
                            <span>📚</span>
                            Documentação da API
                        </a>
                        <a href="/graphql" class="btn btn-secondary">
                            <span>🔍</span>
                            GraphQL Playground
                        </a>
                        <a href="/health" class="btn btn-secondary">
                            <span>🏥</span>
                            Status dos Serviços
                        </a>
                        <a href="/auth/login" class="btn btn-secondary">
                            <span>🔐</span>
                            Área de Login
                        </a>
                    </div>
                </div>
            </div>
            
            <!-- Stats -->
            <section class="stats">
                <div class="stat-card">
                    <div class="stat-number">{api_info['version']}</div>
                    <div class="stat-label">Versão da API</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">{api_info['modules_count']}</div>
                    <div class="stat-label">Módulos ERP</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">100%</div>
                    <div class="stat-label">Uptime</div>
                </div>
                <div class="stat-card">
                    <div class="stat-number">JWT</div>
                    <div class="stat-label">Autenticação Segura</div>
                </div>
            </section>
            
            <!-- Features -->
            <section class="features">
                <div class="feature-card">
                    <div class="feature-icon">🔐</div>
                    <h3 class="feature-title">Autenticação JWT</h3>
                    <p class="feature-description">
                        Sistema completo de autenticação com roles de usuário (admin/user), 
                        tokens seguros e controle de acesso granular.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">📊</div>
                    <h3 class="feature-title">GraphQL + REST</h3>
                    <p class="feature-description">
                        API híbrida com GraphQL para consultas flexíveis e REST para 
                        operações tradicionais. O melhor dos dois mundos.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">🏢</div>
                    <h3 class="feature-title">ERP Empresarial</h3>
                    <p class="feature-description">
                        Sistema completo de gestão empresarial: vendas, estoque, 
                        clientes, fornecedores e relatórios integrados.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">🏥</div>
                    <h3 class="feature-title">Monitoramento</h3>
                    <p class="feature-description">
                        Sistema visual de health check com múltiplos temas, 
                        monitoramento em tempo real e métricas detalhadas.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">🗄️</div>
                    <h3 class="feature-title">MongoDB + Beanie</h3>
                    <p class="feature-description">
                        Banco NoSQL moderno com ODM avançado, 
                        queries otimizadas e estrutura de dados flexível.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">📊</div>
                    <h3 class="feature-title">Relatórios & Analytics</h3>
                    <p class="feature-description">
                        Dashboards executivos, relatórios financeiros e 
                        análises de performance em tempo real.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">💰</div>
                    <h3 class="feature-title">Gestão Financeira</h3>
                    <p class="feature-description">
                        Controle de contas a pagar/receber, fluxo de caixa 
                        e integração com sistemas contábeis.
                    </p>
                </div>
                
                <div class="feature-card">
                    <div class="feature-icon">📦</div>
                    <h3 class="feature-title">Controle de Estoque</h3>
                    <p class="feature-description">
                        Gestão inteligente de inventário, alertas de estoque 
                        baixo e rastreamento de movimentações.
                    </p>
                </div>
            </section>
        </main>
        
        <script>
            // Animação de carregamento suave
            document.addEventListener('DOMContentLoaded', function() {{
                // Fade in animation
                document.body.style.opacity = '0';
                document.body.style.transition = 'opacity 0.5s ease-in-out';
                setTimeout(() => {{
                    document.body.style.opacity = '1';
                }}, 100);
                
                // Parallax effect nos cards
                const cards = document.querySelectorAll('.stat-card, .feature-card');
                
                function handleScroll() {{
                    const scrolled = window.pageYOffset;
                    const rate = scrolled * -0.5;
                    
                    cards.forEach((card, index) => {{
                        const speed = 0.5 + (index * 0.1);
                        card.style.transform = `translateY(${{rate * speed}}px)`;
                    }});
                }}
                
                // Throttle scroll events
                let ticking = false;
                function requestTick() {{
                    if (!ticking) {{
                        requestAnimationFrame(handleScroll);
                        ticking = true;
                        setTimeout(() => {{ ticking = false; }}, 16);
                    }}
                }}
                
                window.addEventListener('scroll', requestTick);
                
                // Contador animado para stats
                const statNumbers = document.querySelectorAll('.stat-number');
                const observer = new IntersectionObserver((entries) => {{
                    entries.forEach(entry => {{
                        if (entry.isIntersecting) {{
                            const target = entry.target;
                            const text = target.textContent;
                            
                            if (text.includes('%')) {{
                                animateNumber(target, 0, parseInt(text), '%');
                            }} else if (text.includes('+')) {{
                                animateNumber(target, 0, parseInt(text), '+');
                            }}
                        }}
                    }});
                }});
                
                statNumbers.forEach(stat => observer.observe(stat));
                
                function animateNumber(element, start, end, suffix = '') {{
                    const duration = 2000;
                    const range = end - start;
                    const increment = range / (duration / 16);
                    let current = start;
                    
                    const timer = setInterval(() => {{
                        current += increment;
                        if (current >= end) {{
                            current = end;
                            clearInterval(timer);
                        }}
                        element.textContent = Math.floor(current) + suffix;
                    }}, 16);
                }}
                
                // Smooth scroll para links internos
                document.querySelectorAll('a[href^="#"]').forEach(anchor => {{
                    anchor.addEventListener('click', function (e) {{
                        e.preventDefault();
                        const target = document.querySelector(this.getAttribute('href'));
                        if (target) {{
                            target.scrollIntoView({{
                                behavior: 'smooth',
                                block: 'start'
                            }});
                        }}
                    }});
                }});
                
                // Loading state para botões
                document.querySelectorAll('.btn').forEach(btn => {{
                    btn.addEventListener('click', function() {{
                        if (this.href && !this.href.includes('#')) {{
                            const originalContent = this.innerHTML;
                            this.innerHTML = '<div class="loading"></div> Carregando...';
                            this.style.pointerEvents = 'none';
                            
                            setTimeout(() => {{
                                this.innerHTML = originalContent;
                                this.style.pointerEvents = 'auto';
                            }}, 1000);
                        }}
                    }});
                }});
            }});
            
            // Auto-update do status
            setInterval(() => {{
                const statusTime = document.querySelector('.status-badge span');
                if (statusTime) {{
                    const now = new Date();
                    const timeStr = now.toLocaleTimeString('pt-BR', {{hour: '2-digit', minute: '2-digit', second: '2-digit'}});
                    statusTime.textContent = `Sistema Operacional • Atualizado às ${{timeStr}}`;
                }}
            }}, 1000);
        </script>
    </body>
    </html>
    """
