# 🏥 Módulo Health Check - Dover API

## 📁 Estrutura da Pasta

```
app/health/
├── __init__.py      # Exports e configuração do módulo
├── health.py        # Lógica core de verificação de serviços
├── routes.py        # Endpoints e rotas FastAPI
├── themes.py        # Temas visuais (escuro/claro)
└── README.md        # Documentação do módulo
```

## 🎯 Responsabilidades

### **`health.py`** - Core Logic

- ✅ Verificação de status do MongoDB
- ✅ Verificação de status do Backend
- ✅ Determinação do status geral do sistema
- ✅ Funções utilitárias de monitoramento

### **`routes.py`** - API Endpoints

- 🌐 `/health` - Interface visual padrão (glassmorphism)
- 🌙 `/health/dark` - Interface com tema escuro
- ☀️ `/health/light` - Interface com tema claro
- 📊 `/health/json` - Dados estruturados JSON

### **`themes.py`** - Visual Themes

- 🎨 Tema escuro profissional
- 🎨 Tema claro minimalista
- 🎨 Estilos CSS organizados por tema
- 🎨 Responsividade e animações

### **`__init__.py`** - Module Interface

- 📦 Exports das funções principais
- 📦 Router configurado
- 📦 Interface limpa para importação

## 🔧 Como Usar

### **Importação no main.py**

```python
from app.health import health_router

app.include_router(health_router)
```

### **Adicionando Novos Serviços**

```python
# Em health.py, adicione:
async def check_redis_status():
    try:
        # Sua lógica aqui
        return {"status": "connected", "message": "Redis OK"}
    except Exception as e:
        return {"status": "error", "message": f"Redis: {str(e)}"}

# Em routes.py, use:
redis_status = await check_redis_status()
```

### **Criando Novo Tema**

```python
# Em themes.py, adicione:
def get_custom_theme_html(general_status, backend_status, database_status, check_time):
    return f"""
    <!DOCTYPE html>
    <html>
    <!-- Seu HTML customizado -->
    </html>
    """

# Em routes.py, adicione rota:
@router.get("/health/custom", response_class=HTMLResponse)
async def health_check_custom_theme():
    # Sua implementação
    pass
```

## 🎨 Temas Disponíveis

### **Padrão (Glassmorphism)**

- Efeito de vidro com backdrop-filter
- Gradiente azul moderno
- Transparências e sombras

### **Escuro (Dark Mode)**

- Background escuro (#0f0f23)
- Cores neon para status
- Layout grid minimalista

### **Claro (Light Mode)**

- Background branco limpo
- Gradiente roxo/azul
- Foco na legibilidade

## 🔍 Status Types

| Status      | Cor         | Descrição                       |
| ----------- | ----------- | ------------------------------- |
| `healthy`   | 🟢 Verde    | Serviço funcionando normalmente |
| `connected` | 🟢 Verde    | Conexão estabelecida            |
| `degraded`  | 🟡 Amarelo  | Funcionamento parcial           |
| `error`     | 🔴 Vermelho | Falha no serviço                |

## 📊 Estrutura de Resposta JSON

```json
{
  "timestamp": "2024-01-15T14:22:32.123456",
  "status": "healthy",
  "services": {
    "backend": {
      "status": "healthy",
      "message": "Dover-Backend operacional"
    },
    "database": {
      "status": "connected",
      "message": "Conectado - 5 usuários cadastrados"
    }
  },
  "version": "1.0.0",
  "uptime": "operational"
}
```

## 🚀 Extensibilidade

### **Adicionando Métricas**

```python
# health.py
async def get_system_metrics():
    return {
        "cpu_usage": "15%",
        "memory_usage": "45%",
        "disk_space": "78%"
    }
```

### **Integrações Externas**

```python
# health.py
async def check_external_api():
    try:
        # Verificar API externa
        response = await httpx.get("https://api.external.com/health")
        return {"status": "connected", "message": "API externa OK"}
    except:
        return {"status": "error", "message": "API externa indisponível"}
```

### **Alertas e Notificações**

```python
# health.py
async def send_alert_if_needed(status):
    if status == "error":
        # Enviar alerta (email, Slack, etc.)
        await send_notification("Sistema com problemas!")
```

## 🔧 Configuração

### **Intervalos de Refresh**

```javascript
// Alterar em routes.py, no JavaScript:
setTimeout(() => location.reload(), 30000); // 30s
setTimeout(() => location.reload(), 60000); // 1min
```

### **Timeouts de Verificação**

```python
# health.py
await asyncio.wait_for(
    db.client.admin.command('ping'),
    timeout=5.0  # 5 segundos
)
```

## 📱 Responsividade

Todos os temas são responsivos e funcionam em:

- 📱 Mobile (320px+)
- 📱 Tablet (768px+)
- 🖥️ Desktop (1024px+)

## 🎯 Casos de Uso

1. **Desenvolvimento**: Verificar se serviços estão rodando
2. **Produção**: Dashboard de monitoramento
3. **DevOps**: Health checks automatizados
4. **Integração**: APIs de monitoramento externo

---

**📦 Módulo organizado e pronto para extensão!**
