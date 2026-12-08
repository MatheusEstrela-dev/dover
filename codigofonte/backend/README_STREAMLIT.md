# 📊 Dover - Integração Streamlit Dashboard

Este documento explica como o Streamlit Dashboard está integrado ao sistema Dover.

## 🚀 Inicialização Automática

O Streamlit Dashboard é iniciado automaticamente junto com o backend FastAPI através do `StreamlitManager`.

### ✅ Configuração Atual

- **Auto-start**: Habilitado por padrão
- **Porta**: 8501
- **Host**: 0.0.0.0 (acessível externamente)
- **Dashboard**: `DASHBOARD/dash_projeto_dover.py`

## 🎯 Como Usar

### Opção 1: Inicialização Completa (Recomendada)

```bash
# A partir do diretório raiz do projeto
python codigofonte/start_dover.py
```

### Opção 2: Apenas Backend (com Streamlit automático)

```bash
# A partir do diretório backend
cd codigofonte/backend
python start_dover_complete.py
```

### Opção 3: Backend FastAPI tradicional

```bash
# A partir do diretório backend
cd codigofonte/backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

### Opção 4: Streamlit Manual (se necessário)

```bash
# A partir do diretório backend
cd codigofonte/backend
streamlit run DASHBOARD/dash_projeto_dover.py --server.port 8501
```

## 🌐 URLs de Acesso

Após inicializar, os serviços estarão disponíveis em:

- **Frontend React**: http://localhost:3000
- **Backend FastAPI**: http://localhost:8000
- **GraphQL Playground**: http://localhost:8000/graphql
- **Streamlit Dashboard**: http://localhost:8501

## ⚙️ Configuração

### Variáveis de Ambiente

As seguintes variáveis controlam o comportamento do Streamlit:

```bash
STREAMLIT_AUTO_START=true     # Iniciar automaticamente
STREAMLIT_PORT=8501           # Porta do Streamlit
STREAMLIT_HOST=0.0.0.0        # Host do Streamlit
```

### Desabilitar Auto-start

Para desabilitar a inicialização automática do Streamlit:

```bash
export STREAMLIT_AUTO_START=false
# ou
set STREAMLIT_AUTO_START=false  # Windows
```

## 🔧 Solução de Problemas

### Streamlit não inicia automaticamente

1. **Verificar se está instalado**:

   ```bash
   pip install streamlit pandas matplotlib seaborn
   ```

2. **Verificar se o arquivo do dashboard existe**:

   ```bash
   ls codigofonte/backend/DASHBOARD/dash_projeto_dover.py
   ```

3. **Iniciar manualmente**:
   ```bash
   cd codigofonte/backend
   streamlit run DASHBOARD/dash_projeto_dover.py
   ```

### Porta 8501 ocupada

Se a porta 8501 estiver ocupada, altere a configuração:

```bash
export STREAMLIT_PORT=8502
```

### Erro de importação

Instale todas as dependências:

```bash
cd codigofonte/backend
pip install -r requirements.txt
pip install streamlit pandas matplotlib seaborn
```

## 📊 Dashboard Features

O dashboard Dover inclui:

- **Análise de Pedidos**: Visualização dos pedidos do MongoDB
- **Gráficos Interativos**: Distribuição por categoria, quantidade, etc.
- **Métricas em Tempo Real**: KPIs do sistema
- **Interface Responsiva**: Layout otimizado para diferentes telas

## 🔄 Logs e Monitoramento

O sistema registra logs detalhados sobre:

- Inicialização do Streamlit
- Status de conexão
- Erros e avisos
- Parada do serviço

Os logs aparecem no console do FastAPI quando o sistema é iniciado.

## 🎨 Personalização

Para personalizar o dashboard:

1. Edite `DASHBOARD/dash_projeto_dover.py`
2. Modifique cores, gráficos e métricas conforme necessário
3. O sistema reiniciará automaticamente (se usando `--reload`)

## 📝 Notas Importantes

- O Streamlit roda em processo separado do FastAPI
- É gerenciado pelo `StreamlitManager`
- Para graciosamente, use Ctrl+C no terminal principal
- O dashboard acessa os mesmos dados do MongoDB que o backend
