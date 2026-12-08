# 📱 Guia de Build - Dover Mobile

Este guia explica como gerar builds do aplicativo Dover Mobile para Android (APK) e iOS (IPA).

---

## 📋 Pré-requisitos

### Requisitos Gerais

1. **Node.js** (v18 ou superior)
   ```bash
   node --version
   ```

2. **Expo CLI**
   ```bash
   npm install -g expo-cli
   ```

3. **EAS CLI**
   ```bash
   npm install -g eas-cli
   ```

4. **Conta Expo**
   - Crie em: https://expo.dev/signup
   - Faça login:
     ```bash
     eas login
     ```

### Requisitos para Android (APK)

- ✅ Apenas conta Expo
- ✅ Grátis

### Requisitos para iOS (IPA)

- ✅ Conta Expo
- ✅ **Conta de Desenvolvedor Apple** ($99/ano)
- ✅ **Apple ID** configurado
- ✅ **Team ID** da Apple
- ✅ Certificados e Provisioning Profiles

---

## 🚀 Como Usar o Script rebuild.ps1

### Passo 1: Navegue até a pasta mobile

```powershell
cd C:\Users\kdes\Documentos\GitHub\DOVER\codigofonte\mobile
```

### Passo 2: Execute o script

```powershell
.\rebuild.ps1
```

### Passo 3: Responda as perguntas

O script guiará você através de 6 etapas:

#### **Etapa 1: Verificar Versões**
Mostra as versões instaladas de Expo, EAS e seu usuário logado.

#### **Etapa 2: Limpar Cache Local? (s/N)**
- **s** - Limpa node_modules, .expo, cache gradle/iOS, reinstala dependências
- **N** - Mantém cache existente (mais rápido)

**Recomendado:** Sempre limpar cache se houver problemas de build.

#### **Etapa 3: Gerar Configuração Nativa (Prebuild)? (s/N)**
- **s** - Gera pastas android/ e ios/ com configurações nativas
- **N** - Usa configuração existente

**Recomendado:** Sim, se for o primeiro build ou se mudou configurações.

#### **Etapa 4: Escolha a Plataforma**
- **1** - Android (APK)
- **2** - iOS (IPA)
- **3** - Ambos (Android + iOS)

#### **Etapa 5: Escolha o Perfil de Build**
- **1** - `preview` (desenvolvimento interno)
- **2** - `production` (produção)

#### **Etapa 6: Build Iniciado!**
O build é enviado para os servidores do Expo. Você receberá uma URL para acompanhar o progresso.

---

## 📦 Perfis de Build

### Preview (Desenvolvimento Interno)
- **Distribuição:** Internal (apenas para teste)
- **Android:** APK
- **iOS:** IPA (não pode publicar na App Store)
- **Uso:** Testes internos, homologação

### Production (Produção)
- **Distribuição:** Internal/Store
- **Android:** APK (para distribuição fora da loja)
- **iOS:** IPA (pode publicar na App Store)
- **Uso:** Versão final para usuários

### Production-Store (Lojas de Apps)
- **Distribuição:** Store
- **Android:** AAB (App Bundle - obrigatório para Google Play)
- **iOS:** IPA (pronto para App Store)
- **Uso:** Publicação oficial nas lojas

---

## 🍎 Configurando Build iOS

### Passo 1: Criar Conta de Desenvolvedor Apple

1. Acesse: https://developer.apple.com/programs/
2. Inscreva-se no Apple Developer Program ($99/ano)
3. Aguarde aprovação (1-2 dias úteis)

### Passo 2: Obter Team ID e App ID

1. Acesse: https://developer.apple.com/account
2. Clique em **Membership**
3. Copie seu **Team ID** (ex: ABC123XYZ)

### Passo 3: Configurar Certificados no EAS

Execute o comando:

```bash
eas build -p ios --profile preview
```

O EAS irá:
1. Detectar que é seu primeiro build iOS
2. Pedir sua Apple ID e senha
3. Gerar certificados automaticamente
4. Salvar os certificados no Expo

**Importante:** Use uma senha de aplicativo específica (App-Specific Password):
1. Acesse: https://appleid.apple.com
2. Vá em **Segurança** > **Senhas de App**
3. Gere uma nova senha
4. Use essa senha no EAS

### Passo 4: Atualizar app.json

Edite `app.json` e adicione:

```json
{
  "expo": {
    "ios": {
      "bundleIdentifier": "com.dover.mobile",
      "buildNumber": "1.0.0",
      "supportsTablet": true
    }
  }
}
```

### Passo 5: Atualizar eas.json

Edite `eas.json` na seção `submit.production.ios`:

```json
{
  "submit": {
    "production": {
      "ios": {
        "appleId": "seu-email@example.com",
        "ascAppId": "1234567890",
        "appleTeamId": "ABC123XYZ"
      }
    }
  }
}
```

**Como obter `ascAppId`:**
1. Acesse: https://appstoreconnect.apple.com
2. Vá em **Meus Apps**
3. Crie um novo app
4. Copie o ID do app (número de 10 dígitos)

---

## 🤖 Build Android (Detalhado)

### APK vs AAB

- **APK** (Android Package)
  - Arquivo instalável direto
  - Ótimo para testes e distribuição fora da loja
  - Tamanho maior

- **AAB** (Android App Bundle)
  - Obrigatório para Google Play
  - Google gera APKs otimizados para cada dispositivo
  - Tamanho menor para usuários finais

### Gerar APK (Teste)

```bash
eas build -p android --profile preview
```

### Gerar AAB (Google Play)

```bash
eas build -p android --profile production-store
```

---

## 📊 Monitorando Builds

### Ver lista de builds

```bash
eas build:list
```

### Ver detalhes de um build

```bash
eas build:view [BUILD_ID]
```

### Baixar build concluído

```bash
# Android
eas build:download --platform android

# iOS
eas build:download --platform ios
```

### Cancelar build em andamento

```bash
eas build:cancel [BUILD_ID]
```

---

## 🚢 Publicando nas Lojas

### Google Play (Android)

1. Gere um AAB:
   ```bash
   eas build -p android --profile production-store
   ```

2. Baixe o AAB:
   ```bash
   eas build:download --platform android
   ```

3. Configure Service Account (opcional):
   - Acesse: https://play.google.com/console
   - Vá em **Configurações** > **Acesso à API**
   - Crie uma Service Account
   - Baixe o JSON
   - Salve como `google-play-service-account.json`

4. Submeta automaticamente:
   ```bash
   eas submit -p android --profile production
   ```

### App Store (iOS)

1. Gere um IPA:
   ```bash
   eas build -p ios --profile production-store
   ```

2. Baixe o IPA:
   ```bash
   eas build:download --platform ios
   ```

3. Submeta automaticamente:
   ```bash
   eas submit -p ios --profile production
   ```

---

## ❓ Solução de Problemas

### "EAS CLI não encontrado"

```bash
npm install -g eas-cli
```

### "Gradle 409 Error" (Android)

Execute o script com limpeza de cache:
```powershell
.\rebuild.ps1
# Escolha "s" para limpar cache
```

### "Certificate Error" (iOS)

1. Revogue certificados antigos:
   ```bash
   eas credentials -p ios
   ```

2. Selecione **Remove all credentials**

3. Refaça o build:
   ```bash
   eas build -p ios --profile preview
   ```

### "Build Failed" - Ver logs

```bash
eas build:view [BUILD_ID]
```

### "Apple ID Error" (iOS)

Certifique-se de usar App-Specific Password:
1. https://appleid.apple.com
2. Segurança > Senhas de App
3. Gere nova senha
4. Use no EAS

---

## 📚 Recursos Adicionais

- **Documentação Expo:** https://docs.expo.dev/
- **EAS Build:** https://docs.expo.dev/build/introduction/
- **EAS Submit:** https://docs.expo.dev/submit/introduction/
- **Apple Developer:** https://developer.apple.com/
- **Google Play Console:** https://play.google.com/console/

---

## 🎯 Resumo Rápido

### Build Android (APK)
```powershell
.\rebuild.ps1
# Escolha: Android > Preview
```

### Build iOS (IPA)
```powershell
.\rebuild.ps1
# Escolha: iOS > Preview
```

### Build Ambos
```powershell
.\rebuild.ps1
# Escolha: Ambos > Production
```

### Download do Build
```bash
eas build:download --platform android  # APK
eas build:download --platform ios      # IPA
```

---

**Última atualização:** Novembro 2025
**Versão:** 1.0.0
