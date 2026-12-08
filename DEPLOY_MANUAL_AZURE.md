# 🚀 Deploy Manual do Frontend Dover no Azure (SEM Azure CLI)

## ⚡ Método Rápido - Sem precisar do Azure CLI!

Este guia mostra como fazer o deploy usando **apenas o Portal Azure** e **Docker Desktop**.

---

## 📋 Pré-requisitos

- ✅ Docker Desktop instalado e rodando
- ✅ Acesso ao Portal Azure (https://portal.azure.com)
- ✅ Container Registry já criado (`apidover.azurecr.io`)
- ✅ Web App já criado (`doversite.azurewebsites.net`)

---

## 🎯 Passo a Passo

### Passo 1: Build da Imagem Localmente ⏱️ 3-5 min

Abra o **PowerShell** ou **Git Bash** e execute:

```bash
cd C:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\frontend

docker build --target serve -t apidover.azurecr.io/dover-frontend:latest .
```

**Aguarde o build completar.** Deve aparecer:
```
Successfully built XXXXX
Successfully tagged apidover.azurecr.io/dover-frontend:latest
```

**Verificar se a imagem foi criada:**
```bash
docker images | grep dover-frontend
```

Deve mostrar a imagem `apidover.azurecr.io/dover-frontend` com tag `latest`.

---

### Passo 2: Fazer Login no Azure Container Registry ⏱️ 1 min

#### Opção A: Pelo Portal Azure (Recomendado)

1. Acesse https://portal.azure.com
2. Procure por **"apidover"** (Container Registry)
3. No menu lateral, clique em **"Access keys"**
4. Anote:
   - **Login server:** `apidover.azurecr.io`
   - **Username:** (copie o username)
   - **Password:** (clique em "Show" e copie a password)

5. No PowerShell/Bash, faça login:
```bash
docker login apidover.azurecr.io
# Username: [cole o username]
# Password: [cole a password]
```

Deve aparecer: **"Login Succeeded"**

#### Opção B: Com Azure CLI (Se tiver instalado)

```bash
az acr login --name apidover
```

---

### Passo 3: Push da Imagem para Azure ⏱️ 2-3 min

Agora envie a imagem para o Azure Container Registry:

```bash
docker push apidover.azurecr.io/dover-frontend:latest
```

**Aguarde o upload completar.** Você verá o progresso:
```
The push refers to repository [apidover.azurecr.io/dover-frontend]
xxxxx: Pushed
xxxxx: Pushed
...
latest: digest: sha256:xxxxx size: xxxx
```

**Verificar no Portal Azure:**
1. Vá em https://portal.azure.com
2. Procure **"apidover"** (Container Registry)
3. Clique em **"Repositories"**
4. Deve aparecer **"dover-frontend"** com tag **"latest"**

---

### Passo 4: Configurar o Web App para Usar o Container ⏱️ 2 min

#### 4.1 - Acessar Web App

1. No Portal Azure, procure por **"doversite"** (App Service)
2. No menu lateral, vá em **"Deployment Center"**

#### 4.2 - Configurar Container

1. Em **"Registry source"**, selecione **"Azure Container Registry"**
2. Configure:
   - **Registry:** `apidover`
   - **Image:** `dover-frontend`
   - **Tag:** `latest`
3. Clique em **"Save"** no topo

#### 4.3 - Configurar Porta

1. No menu lateral do Web App, vá em **"Configuration"**
2. Clique em **"Application settings"**
3. Clique em **"+ New application setting"**
4. Adicione:
   - **Name:** `WEBSITES_PORT`
   - **Value:** `80`
5. Clique em **"OK"** e depois **"Save"**

---

### Passo 5: Restart do Web App ⏱️ 30 seg

1. No Web App `doversite`, no topo da página, clique em **"Restart"**
2. Confirme clicando em **"Yes"**
3. Aguarde a mensagem de sucesso

---

### Passo 6: Verificar o Deploy ⏱️ 2-3 min

**Aguarde 2-3 minutos** para o Azure baixar e iniciar o container.

#### Verificar Logs

1. No Web App, vá em **"Log stream"** (menu lateral)
2. Aguarde os logs aparecerem
3. Procure por mensagens de sucesso

#### Testar o Site

1. Acesse: **https://doversite.azurewebsites.net**
2. O site deve carregar sem erros!

---

## 🐛 Troubleshooting

### Erro: "Login Succeeded" mas push falha

**Solução:** Verifique se o Registry tem permissão de Admin habilitada:
1. No ACR `apidover`, vá em **"Access keys"**
2. Habilite **"Admin user"**
3. Tente o push novamente

### Erro: "Application Error" no site

**Causas possíveis:**
1. Container ainda está iniciando - **Aguarde 2-3 minutos**
2. Porta incorreta - Verifique se `WEBSITES_PORT=80` está configurado
3. Imagem não encontrada - Verifique se o push foi bem-sucedido

**Solução:**
1. Vá em **"Log stream"** no Web App
2. Procure por erros
3. Se necessário, **Restart** o Web App novamente

### Container não inicia

1. Verifique os logs em **"Log stream"**
2. Vá em **"Deployment Center"** e verifique se a imagem está correta
3. Verifique se o ACR tem credenciais corretas

---

## ✅ Checklist de Verificação

Antes de considerar o deploy completo:

- [ ] Build da imagem local concluído sem erros
- [ ] Login no ACR realizado com sucesso
- [ ] Push da imagem para ACR concluído
- [ ] Imagem aparece no ACR no Portal Azure
- [ ] Web App configurado para usar a imagem
- [ ] `WEBSITES_PORT=80` configurado
- [ ] Web App reiniciado
- [ ] Site acessível em https://doversite.azurewebsites.net
- [ ] Console do navegador (F12) sem erros críticos
- [ ] API conectando corretamente (https://apidover.azurewebsites.net)

---

## 🔄 Para Atualizar o Site (Próximos Deploys)

Depois que o deploy inicial funcionar, para atualizar:

```bash
# 1. Build da nova versão
cd C:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\frontend
docker build --target serve -t apidover.azurecr.io/dover-frontend:latest .

# 2. Push para ACR
docker push apidover.azurecr.io/dover-frontend:latest

# 3. Restart no Portal Azure
# Web App → Restart
```

**Ou use o GitHub Actions** configurado para deploy automático!

---

## 📊 Tempo Total Estimado

| Etapa | Tempo |
|-------|-------|
| Build local | 3-5 min |
| Login ACR | 1 min |
| Push imagem | 2-3 min |
| Configurar Web App | 2 min |
| Restart e verificação | 3 min |
| **TOTAL** | **~12 minutos** |

---

## 🎯 Resultado Final

Depois de seguir todos os passos:

- ✅ **Frontend deployado**: https://doversite.azurewebsites.net
- ✅ **Backend funcionando**: https://apidover.azurewebsites.net
- ✅ **Container no ACR**: apidover.azurecr.io/dover-frontend:latest
- ✅ **Logs acessíveis**: Portal Azure → doversite → Log stream

---

## 📞 Ajuda Adicional

Se ainda assim não funcionar:

1. **Verifique os logs detalhados** em Log stream
2. **Tire screenshots** dos erros
3. **Verifique o backend** em https://apidover.azurewebsites.net/health
4. **Teste a imagem localmente**:
   ```bash
   docker run -d -p 8080:80 apidover.azurecr.io/dover-frontend:latest
   # Acesse http://localhost:8080
   ```

---

**Versão:** 1.0.0
**Data:** 09/11/2025
**Autor:** Dover Team

**🎉 Boa sorte com o deploy!**
