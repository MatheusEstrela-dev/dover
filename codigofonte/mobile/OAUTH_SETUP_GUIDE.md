# 🔐 Guia de Configuração OAuth - Dover Mobile

Este guia explica como configurar autenticação OAuth com Google e Facebook no Dover Mobile.

---

## 📋 Visão Geral

O Dover Mobile implementa autenticação OAuth seguindo os princípios **DRY** e **SOLID**:

- ✅ **Service Layer** (`oauth.service.ts`) - Lógica de OAuth reutilizável
- ✅ **Custom Hook** (`useOAuth.ts`) - Hook React para componentes
- ✅ **Error Handling** - Tratamento centralizado de erros
- ✅ **Type Safety** - TypeScript em todo o código

---

## 🔵 Configurar Google OAuth

### Passo 1: Criar Projeto no Google Cloud Console

1. Acesse: https://console.cloud.google.com/
2. Crie um novo projeto ou selecione um existente
3. Nome do projeto: **Dover Mobile**

### Passo 2: Ativar Google+ API

1. No menu lateral, vá em **APIs e Serviços** > **Biblioteca**
2. Pesquise por **Google+ API**
3. Clique em **Ativar**

### Passo 3: Criar Credenciais OAuth

1. Vá em **APIs e Serviços** > **Credenciais**
2. Clique em **+ Criar Credenciais** > **ID do cliente OAuth**
3. Escolha **Aplicativo da Web**

#### Configurar Tela de Consentimento

Se solicitado, configure a tela de consentimento:
- Nome do aplicativo: **Dover Mobile**
- E-mail de suporte: Seu e-mail
- Domínio autorizado: (deixe em branco por enquanto)
- Escopo: `email`, `profile`, `openid`

### Passo 4: Configurar URIs de Redirecionamento

**Importante:** Você precisa de 3 Client IDs diferentes:

#### 4.1 Client ID para Web

1. Tipo: **Aplicativo da Web**
2. Nome: **Dover Mobile (Web)**
3. URIs de redirecionamento autorizados:
   ```
   https://auth.expo.io/@your-expo-username/dover-mobile
   ```
4. Copie o **Client ID**
5. Salve como `WEB_CLIENT_ID`

#### 4.2 Client ID para Android

1. Tipo: **Android**
2. Nome: **Dover Mobile (Android)**
3. Nome do pacote: `com.dover.mobile`
4. SHA-1 do certificado:
   ```bash
   # Obter SHA-1 para desenvolvimento
   cd android
   ./gradlew signingReport

   # Ou use keytool
   keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey -storepass android -keypass android
   ```
5. Copie o **Client ID**
6. Salve como `ANDROID_CLIENT_ID`

#### 4.3 Client ID para iOS

1. Tipo: **iOS**
2. Nome: **Dover Mobile (iOS)**
3. Bundle ID: `com.dover.mobile`
4. Copie o **Client ID**
5. Salve como `IOS_CLIENT_ID`

### Passo 5: Atualizar Código

Edite `src/services/oauth.service.ts`:

```typescript
export const OAUTH_CONFIG = {
  google: {
    androidClientId: 'SEU_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'SEU_IOS_CLIENT_ID.apps.googleusercontent.com',
    webClientId: 'SEU_WEB_CLIENT_ID.apps.googleusercontent.com',
    // ...
  },
  // ...
}
```

---

## 🔵 Configurar Facebook OAuth

### Passo 1: Criar Aplicativo no Facebook Developers

1. Acesse: https://developers.facebook.com/
2. Clique em **Meus Apps** > **Criar App**
3. Escolha: **Consumidor**
4. Nome do app: **Dover Mobile**
5. E-mail de contato: Seu e-mail

### Passo 2: Configurar Facebook Login

1. No painel do app, vá em **Adicionar Produto**
2. Selecione **Facebook Login**
3. Escolha **Configurações**

### Passo 3: Configurar URIs de Redirecionamento

1. Em **Facebook Login** > **Configurações**
2. **URIs de Redirecionamento OAuth Válidos**:
   ```
   https://auth.expo.io/@your-expo-username/dover-mobile
   fb{SEU_APP_ID}://authorize
   dover://auth
   ```
3. **Usar Autenticação Estrita de Fluxo de Redirecionamento**: Sim

### Passo 4: Configurar Plataformas

#### Android

1. Vá em **Configurações** > **Básico** > **Adicionar Plataforma**
2. Escolha **Android**
3. **Nome do Pacote**: `com.dover.mobile`
4. **Nome da Classe**: `MainActivity`
5. **Hash de Chave**:
   ```bash
   # Gerar hash de chave
   keytool -exportcert -alias androiddebugkey -keystore ~/.android/debug.keystore | openssl sha1 -binary | openssl base64
   # Senha: android
   ```

#### iOS

1. Vá em **Configurações** > **Básico** > **Adicionar Plataforma**
2. Escolha **iOS**
3. **ID do Pacote**: `com.dover.mobile`
4. **Logins Únicos**: Ativado

### Passo 5: Obter App ID

1. Vá em **Configurações** > **Básico**
2. Copie o **ID do Aplicativo**
3. Salve como `FACEBOOK_APP_ID`

### Passo 6: Atualizar Código

Edite `src/services/oauth.service.ts`:

```typescript
export const OAUTH_CONFIG = {
  // ...
  facebook: {
    appId: 'SEU_FACEBOOK_APP_ID',
    // ...
  },
}
```

---

## 🔧 Configurar Expo

### Atualizar app.json

Edite `app.json`:

```json
{
  "expo": {
    "scheme": "dover",
    "android": {
      "package": "com.dover.mobile",
      "googleServicesFile": "./google-services.json"
    },
    "ios": {
      "bundleIdentifier": "com.dover.mobile",
      "googleServicesFile": "./GoogleService-Info.plist",
      "config": {
        "usesNonExemptEncryption": false
      }
    },
    "facebookScheme": "fb{SEU_FACEBOOK_APP_ID}",
    "facebookAppId": "SEU_FACEBOOK_APP_ID",
    "facebookDisplayName": "Dover Mobile"
  }
}
```

---

## 🖥️ Configurar Backend

### Criar Endpoint OAuth no FastAPI

Crie `backend/app/auth/oauth.py`:

```python
from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
import requests

router = APIRouter()

class OAuthLoginRequest(BaseModel):
    provider: str  # 'google' ou 'facebook'
    providerId: str
    email: str
    name: str
    picture: str = None
    accessToken: str

@router.post("/auth/oauth")
async def oauth_login(data: OAuthLoginRequest):
    """
    Autenticação via OAuth (Google/Facebook)
    """
    # Validar token com provedor
    if data.provider == "google":
        valid = await verify_google_token(data.accessToken, data.providerId)
    elif data.provider == "facebook":
        valid = await verify_facebook_token(data.accessToken, data.providerId)
    else:
        raise HTTPException(status_code=400, detail="Provedor inválido")

    if not valid:
        raise HTTPException(status_code=401, detail="Token inválido")

    # Buscar ou criar usuário
    user = await get_or_create_oauth_user(
        provider=data.provider,
        provider_id=data.providerId,
        email=data.email,
        name=data.name,
        picture=data.picture
    )

    # Gerar JWT token
    access_token = create_access_token(data={"sub": user.username})

    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }

async def verify_google_token(access_token: str, user_id: str) -> bool:
    """Verifica token do Google"""
    try:
        response = requests.get(
            "https://www.googleapis.com/userinfo/v2/me",
            headers={"Authorization": f"Bearer {access_token}"}
        )
        data = response.json()
        return data.get("id") == user_id
    except:
        return False

async def verify_facebook_token(access_token: str, user_id: str) -> bool:
    """Verifica token do Facebook"""
    try:
        response = requests.get(
            f"https://graph.facebook.com/me?access_token={access_token}"
        )
        data = response.json()
        return data.get("id") == user_id
    except:
        return False

async def get_or_create_oauth_user(
    provider: str,
    provider_id: str,
    email: str,
    name: str,
    picture: str = None
):
    """Busca ou cria usuário OAuth"""
    # Buscar usuário existente
    user = await users_collection.find_one({
        f"oauth.{provider}": provider_id
    })

    if not user:
        # Criar novo usuário
        user_data = {
            "username": email.split("@")[0],
            "email": email,
            "nome": name,
            "picture": picture,
            "oauth": {
                provider: provider_id
            },
            "is_active": True,
            "created_at": datetime.utcnow()
        }
        result = await users_collection.insert_one(user_data)
        user = await users_collection.find_one({"_id": result.inserted_id})

    return user
```

### Adicionar Rota ao Main

Edite `backend/app/main.py`:

```python
from app.auth.oauth import router as oauth_router

app.include_router(oauth_router)
```

---

## 📱 Instalar Dependências

```bash
npm install expo-auth-session expo-web-browser
```

---

## 🧪 Testar OAuth

### Desenvolvimento (Expo Go)

```bash
npm start
```

1. Escaneie o QR Code no Expo Go
2. Abra a tela de Login
3. Toque no botão do Google ou Facebook
4. Faça login no navegador
5. O app receberá o token automaticamente

### Build Standalone

```bash
eas build -p android --profile preview
```

Após o build:
1. Baixe o APK
2. Instale no dispositivo
3. Teste os botões OAuth

---

## ❓ Solução de Problemas

### "Invalid Client ID"

- Verifique se os Client IDs estão corretos
- Certifique-se de usar o Client ID correto para cada plataforma

### "Redirect URI Mismatch"

- Verifique se adicionou todas as URIs de redirecionamento
- Use `expo start --dev-client` e verifique o log do redirect URI

### "SHA-1 Certificate Fingerprint Mismatch"

- Gere novamente o SHA-1:
  ```bash
  keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey
  ```
- Adicione no Google Cloud Console e Facebook Developers

### "OAuth Config Not Found"

- Verifique se substituiu `YOUR_CLIENT_ID` pelos IDs reais
- Execute `isOAuthConfigured()` para verificar

---

## 📚 Recursos Adicionais

- **Google OAuth:** https://developers.google.com/identity/protocols/oauth2
- **Facebook Login:** https://developers.facebook.com/docs/facebook-login
- **Expo Auth Session:** https://docs.expo.dev/versions/latest/sdk/auth-session/
- **OAuth 2.0 Spec:** https://oauth.net/2/

---

**Última atualização:** Novembro 2025
