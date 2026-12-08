# 🔧 Guia do Script rebuild.ps1

## 📋 O que é o rebuild.ps1?

Script PowerShell automatizado para fazer build de produção do Dover Mobile com **detecção automática de API**.

## ✨ Melhorias Implementadas

### 1. **4 Perfis de Build Disponíveis**

| Perfil | API Usada | Uso |
|--------|-----------|-----|
| `development` | `http://192.168.x.x:8000` | Desenvolvimento local |
| `preview` | `https://apidover.azurewebsites.net` | Testes internos |
| `production` | `https://apidover.azurewebsites.net` | Build final |
| `production-store` | `https://apidover.azurewebsites.net` | Publicação em lojas |

### 2. **Confirmação com Informações da API**

Antes de iniciar o build, o script mostra:

```
6. Confirmacao do Build...
   Perfil: production
   API: API Azure (apidover.azurewebsites.net)
   Platform: Android
   Clear Cache: SIM

   IMPORTANTE:
   - Build de PRODUCAO
   - Conecta na API AZURE: https://apidover.azurewebsites.net
   - Nao precisa de backend local

   Continuar? (s/N):
```

### 3. **Instruções de Verificação**

Ao final do build, mostra como verificar se a API está correta:

```
VERIFICAR API NO APP:

  Ao abrir o app, verifique os logs:
    🔧 PERFIL ATIVO: Producao Azure
    🌐 API_URL: https://apidover.azurewebsites.net

  Se nao aparecer a API correta, reporte o problema!
```

## 🚀 Como Usar

### Passo 1: Abrir PowerShell na pasta mobile

```powershell
cd c:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\mobile
```

### Passo 2: Executar o script

```powershell
.\rebuild.ps1
```

### Passo 3: Responder as perguntas

#### 1️⃣ Verificação de Versões
- Mostra versões do Expo CLI e EAS CLI
- Verifica se está logado no EAS

#### 2️⃣ Limpar Cache Local?
```
2. Deseja limpar cache local? (s/N):
```
- **s**: Limpa node_modules, .expo, cache do Gradle, etc.
- **N**: Mantém cache existente (build mais rápido)

#### 3️⃣ Gerar Configuração Nativa?
```
3. Deseja gerar configuracao nativa (prebuild)? (s/N):
```
- **s**: Executa `expo prebuild --clean` (Android/iOS nativos)
- **N**: Usa configuração existente

#### 4️⃣ Escolher Plataforma
```
4. Escolha a plataforma:
   1. Android (APK)
   2. iOS (IPA)
   3. Ambos (Android + iOS)

   Plataforma (1/2/3):
```

#### 5️⃣ Escolher Perfil de Build ⭐ **NOVO**
```
5. Escolha o perfil de build:
   1. development (desenvolvimento local - API local)
   2. preview (teste interno - API Azure)
   3. production (producao - API Azure)
   4. production-store (lojas - API Azure)

   Perfil (1/2/3/4):
```

**Para produção, escolha opção 3 ou 4!**

#### 6️⃣ Confirmação Final ⭐ **NOVO**
```
6. Confirmacao do Build...
   Perfil: production
   API: API Azure (apidover.azurewebsites.net)
   Platform: Android
   Clear Cache: SIM

   IMPORTANTE:
   - Build de PRODUCAO
   - Conecta na API AZURE: https://apidover.azurewebsites.net
   - Nao precisa de backend local

   Continuar? (s/N):
```

Última chance de verificar se está usando a API correta!

## 📱 Build de Produção Completo

### Exemplo: Build Android de Produção

```powershell
# 1. Abrir PowerShell
cd c:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\mobile

# 2. Executar script
.\rebuild.ps1

# 3. Responder:
#    - Limpar cache? s
#    - Prebuild? N
#    - Plataforma? 1 (Android)
#    - Perfil? 3 (production)
#    - Continuar? s
```

### Exemplo: Build Preview (Teste)

```powershell
.\rebuild.ps1

# Responder:
#    - Limpar cache? N
#    - Prebuild? N
#    - Plataforma? 1 (Android)
#    - Perfil? 2 (preview)
#    - Continuar? s
```

## ✅ Verificar se Deu Certo

### 1. Acompanhar Build no EAS

```powershell
eas build:list
```

### 2. Baixar o APK

```powershell
eas build:download --platform android
```

### 3. Instalar e Verificar Logs

Ao abrir o app, procure nos logs:

**✅ Build de Produção (CORRETO):**
```
🔧 PERFIL ATIVO: Producao Azure
🌐 API_URL: https://apidover.azurewebsites.net
```

**❌ Build de Desenvolvimento (ERRADO):**
```
🔧 PERFIL ATIVO: Desenvolvimento Local
🌐 API_URL: http://192.168.68.101:8000
```

## 🔍 Troubleshooting

### Problema: Build usando API local em produção

**Sintoma:**
```
Erro no login
Não foi possível conectar ao servidor.
Verifique se:
• Você tem conexão com a internet
• O servidor está acessível em http://192.168.68.101:8000
```

**Causa:** Build feito com perfil `development` (opção 1)

**Solução:** Refaça o build escolhendo perfil `production` (opção 3):
```powershell
.\rebuild.ps1
# Escolha: Perfil? 3 (production)
```

### Problema: Script não executa

**Sintoma:**
```
.\rebuild.ps1 : File cannot be loaded because running scripts is disabled
```

**Solução:**
```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
.\rebuild.ps1
```

### Problema: EAS CLI não instalado

**Sintoma:**
```
EAS CLI: NAO INSTALADO
```

**Solução:**
```powershell
npm install -g eas-cli
eas login
```

## 📊 Comparação: Antes vs Depois

### ❌ Antes (Problema)
- Perfil hardcoded em `api.ts`: `ACTIVE_PROFILE = 'LOCAL'`
- **Todos os builds** usavam API local
- Não havia confirmação de qual API seria usada
- Usuários recebiam erro de conexão em produção

### ✅ Depois (Solução)
- Detecção automática: `ACTIVE_PROFILE = __DEV__ ? 'LOCAL' : 'PRODUCTION'`
- **Builds de produção** usam API Azure automaticamente
- Script mostra qual API será usada antes de buildar
- Instruções de verificação no final do build
- 4 perfis de build para diferentes cenários

## 🎯 Recomendações

### Para Desenvolvimento
- Use perfil **development** (opção 1)
- Não precisa limpar cache sempre
- Backend local deve estar rodando

### Para Testes Internos
- Use perfil **preview** (opção 2)
- Limpe cache se houver mudanças grandes
- Não precisa de backend local

### Para Produção Final
- Use perfil **production** (opção 3)
- **SEMPRE** limpe o cache (opção s)
- Verifique logs após instalar
- Teste login e todas funcionalidades

### Para Publicação em Lojas
- Use perfil **production-store** (opção 4)
- Gera AAB em vez de APK
- Limpe todo o cache
- Faça testes completos antes

## 📝 Checklist de Build de Produção

- [ ] Backend Azure está acessível (https://apidover.azurewebsites.net/health)
- [ ] Executei `.\rebuild.ps1`
- [ ] Escolhi perfil **production** (opção 3)
- [ ] Confirmei que API é **Azure** na tela de confirmação
- [ ] Build completou sem erros
- [ ] Baixei o APK com `eas build:download`
- [ ] Instalei o APK no dispositivo
- [ ] Logs mostram: `PERFIL ATIVO: Producao Azure`
- [ ] Logs mostram: `API_URL: https://apidover.azurewebsites.net`
- [ ] Testei login com sucesso
- [ ] Testei funcionalidades principais

## 🆘 Suporte

Se o build falhar ou a API estiver errada:

1. Verifique os logs do build: `eas build:view [BUILD_ID]`
2. Verifique qual perfil foi usado
3. Confirme que `src/services/api.ts` tem: `__DEV__ ? 'LOCAL' : 'PRODUCTION'`
4. Refaça o build escolhendo o perfil correto

---

**Atualizado:** Novembro 2025
**Versão:** 2.0 (com detecção automática de API)
