# 📊 Configurar Streamlit Dashboard no Azure

## 🎯 Problema

O Dashboard Streamlit não está rodando em produção (https://doversite.azurewebsites.net/performance)

**Erro:** "Dashboard Streamlit Não Encontrado - localhost:8501"

---

## ✅ Solução

O Streamlit precisa ser configurado no **backend** (apidover.azurewebsites.net), não no frontend.

### Arquitetura Correta:

```
Frontend (doversite.azurewebsites.net)
    ↓ chama
Backend (apidover.azurewebsites.net:8000)
    ↓ inicia automaticamente
Streamlit (apidover.azurewebsites.net:8501)
```

---

## 🔧 O QUE FOI CORRIGIDO

✅ **Dockerfile do backend atualizado**
- Porta 8501 agora está exposta
- Streamlit inicia automaticamente com o FastAPI

---

## 🚀 DEPLOY DO BACKEND ATUALIZADO

### Passo 1: Build da Nova Imagem do Backend

O build está rodando em background. Quando terminar:

```powershell
# Verificar se o build completou
docker images | grep dover-backend

# Deve mostrar:
# apidover.azurecr.io/dover-backend   latest   [IMAGE_ID]   [TIMESTAMP]
```

### Passo 2: Push para Azure Container Registry

```powershell
# Login no ACR (se necessário)
docker login apidover.azurecr.io
# User: APIDOVER
# Pass: <AZURE_REGISTRY_PASSWORD>

# Push da imagem
docker push apidover.azurecr.io/dover-backend:latest
```

---

## ⚙️ CONFIGURAR NO PORTAL AZURE

### Passo 1: Atualizar Web App do Backend

1. Acesse https://portal.azure.com
2. Busque por **"apidover"** (o Web App do backend)
3. Vá em **"Deployment Center"**
4. Configure:
   - **Registry:** apidover
   - **Image:** dover-backend
   - **Tag:** latest
5. Clique em **"Save"**

### Passo 2: Configurar Portas

1. Ainda em **apidover**, vá em **"Configuration"**
2. Vá em **"Application settings"**
3. Verifique/adicione as seguintes variáveis:

| Nome | Valor | Descrição |
|------|-------|-----------|
| `WEBSITES_PORT` | `8000` | Porta principal do FastAPI |
| `STREAMLIT_PORT` | `8501` | Porta do Streamlit |
| `STREAMLIT_AUTO_START` | `true` | Iniciar Streamlit automaticamente |
| `STREAMLIT_HOST` | `0.0.0.0` | Host do Streamlit |

4. Clique em **"Save"**
5. Clique em **"Continue"**

### Passo 3: Configurar Port Mappings (IMPORTANTE!)

**O Azure Web App precisa saber sobre a porta 8501:**

1. Em **"Configuration"**, vá para a aba **"General settings"**
2. Em **"Platform settings"**, procure por **"Port"** ou **"EXPOSE"**

**Nota:** O Azure Web App standard **só expõe uma porta publicamente**. Para ter múltiplas portas (8000 e 8501), você precisa:

#### Opção A: Usar NGINX como Proxy Reverso (Recomendado)

Criar um proxy que redireciona:
- `/` → FastAPI (porta 8000)
- `/streamlit` → Streamlit (porta 8501)

#### Opção B: Usar Azure Container Instances (Suporta múltiplas portas)

Mover o backend para Azure Container Instances que suporta múltiplas portas.

#### Opção C: Streamlit Embeddido (Solução Rápida)

Fazer o FastAPI servir o Streamlit em uma rota específica.

---

## 🎯 SOLUÇÃO RÁPIDA: Configurar Proxy no Frontend

**Alternativa:** Fazer o frontend chamar o Streamlit através do backend FastAPI.

### Atualizar Frontend

O frontend já está configurado para chamar:
- `http://localhost:8501` em desenvolvimento
- `https://apidover.azurewebsites.net:8501` em produção

**Problema:** O Azure Web App não expõe a porta 8501 externamente.

**Solução:** Criar endpoint no FastAPI que faz proxy para o Streamlit.

---

## 📝 INSTRUÇÕES DETALHADAS

### 1. Fazer Deploy do Backend Atualizado

```bash
# 1. Aguardar build terminar (rodando em background)
# Verificar progresso:
docker images | grep dover-backend

# 2. Login no ACR
docker login apidover.azurecr.io

# 3. Push
docker push apidover.azurecr.io/dover-backend:latest

# 4. Configurar no Portal Azure (ver Passo 1 acima)
```

### 2. Testar Streamlit Localmente Primeiro

```bash
# Testar se o backend local inicia o Streamlit
docker run -p 8000:8000 -p 8501:8501 apidover.azurecr.io/dover-backend:latest

# Acessar:
# - FastAPI: http://localhost:8000
# - Streamlit: http://localhost:8501
```

### 3. Verificar Logs no Azure

1. Portal Azure → apidover → **Log stream**
2. Procure por:
   - `🚀 Iniciando Streamlit Dashboard automaticamente...`
   - `✅ Dashboard Streamlit disponível em: http://0.0.0.0:8501`
   - `📊 Acesse o dashboard em: http://localhost:8501`

---

## 🐛 Troubleshooting

### Streamlit não inicia no Azure

**Causa:** Dependências faltando ou configuração incorreta.

**Solução:**
1. Verifique logs: `apidover` → Log stream
2. Verifique se Streamlit está no `requirements.txt`
3. Verifique variável `STREAMLIT_AUTO_START=true`

### Porta 8501 não acessível externamente

**Causa:** Azure Web App só expõe uma porta publicamente.

**Solução:**
- Use Azure Container Instances (suporta múltiplas portas)
- Ou configure NGINX como proxy reverso
- Ou use a solução de proxy via FastAPI

### Frontend mostra erro "localhost:8501"

**Causa:** Frontend está tentando acessar Streamlit localmente.

**Solução:**
Atualizar configuração do frontend para acessar via backend:
- Usar `https://apidover.azurewebsites.net:8501`
- Ou criar endpoint proxy no FastAPI

---

## 🎯 PRÓXIMOS PASSOS

1. ⏳ **Aguardar build do backend terminar**
2. 🚀 **Push da imagem para ACR**
3. ⚙️ **Configurar Web App no Azure**
4. 🔄 **Restart do backend**
5. 📊 **Testar Streamlit**

---

## 📊 Status Atual

| Item | Status |
|------|--------|
| Dockerfile atualizado | ✅ Porta 8501 exposta |
| Build em progresso | ⏳ Aguardando |
| Push para ACR | ⏳ Pendente |
| Configuração Azure | ⏳ Pendente |
| Teste de produção | ⏳ Pendente |

---

## 🔗 URLs Relevantes

- **Backend API:** https://apidover.azurewebsites.net
- **Backend Health:** https://apidover.azurewebsites.net/health
- **Streamlit (depois do deploy):** https://apidover.azurewebsites.net:8501
- **Frontend:** https://doversite.azurewebsites.net
- **Portal Azure:** https://portal.azure.com

---

**Versão:** 1.0.0
**Data:** 09/11/2025
**Status:** Em configuração
