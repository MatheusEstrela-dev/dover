# 🚀 Configuração de API para Produção

## ✅ Problema Resolvido

O app estava usando a API local (192.168.68.101:8000) mesmo em builds de produção.

## 🔧 Solução Implementada

### Detecção Automática de Ambiente

O sistema agora **detecta automaticamente** se está em desenvolvimento ou produção:

```typescript
// src/services/api.ts
const ACTIVE_PROFILE = __DEV__ ? 'LOCAL' : 'PRODUCTION';
```

- **Desenvolvimento** (`npm start`): Usa IP local detectado automaticamente
- **Produção** (builds EAS): Usa `https://apidover.azurewebsites.net`

### Variável `__DEV__`

- `__DEV__ === true`: Modo desenvolvimento (Metro bundler)
- `__DEV__ === false`: Modo produção (builds otimizadas)

## 📦 Como Fazer Build de Produção

### Build APK de Produção

```bash
cd codigofonte/mobile
eas build --profile production --platform android
```

### Build Preview (Teste)

```bash
eas build --profile preview --platform android
```

### Build para Lojas

```bash
eas build --profile production-store --platform android
```

## 🔍 Verificar Qual API Está Sendo Usada

Ao iniciar o app, verifique os logs:

```
🔧 PERFIL ATIVO: Produção Azure
📝 Descrição: Conecta ao backend em produção no Azure
🌐 API_URL configurada: https://apidover.azurewebsites.net
```

## ⚙️ Perfis de Build Configurados

### `development`
- **Uso**: Desenvolvimento local
- **API**: IP local auto-detectado
- **Build**: APK development

### `preview`
- **Uso**: Testes internos
- **API**: **Produção Azure** ✅
- **Build**: APK release
- **Env**: `NODE_ENV=production`

### `production`
- **Uso**: Build final
- **API**: **Produção Azure** ✅
- **Build**: APK release
- **Env**: `NODE_ENV=production`

### `production-store`
- **Uso**: Publicação em lojas
- **API**: **Produção Azure** ✅
- **Build**: AAB (Android App Bundle)
- **Env**: `NODE_ENV=production`

## 🧪 Como Testar

### 1. Testar em Desenvolvimento (Local)

```bash
npm start
```

**Resultado esperado:**
```
🔧 PERFIL ATIVO: Desenvolvimento Local
🌐 API_URL: http://192.168.68.101:8000
```

### 2. Testar Build de Produção

```bash
eas build --profile preview --platform android
```

Após instalar o APK, verifique os logs:

```
🔧 PERFIL ATIVO: Produção Azure
🌐 API_URL: https://apidover.azurewebsites.net
```

## 📝 Arquivos Modificados

### [src/services/api.ts](src/services/api.ts#L28)
```diff
- const ACTIVE_PROFILE = 'LOCAL'; // Hardcoded
+ const ACTIVE_PROFILE = __DEV__ ? 'LOCAL' : 'PRODUCTION'; // Automático
```

### [eas.json](eas.json#L31-44)
```diff
  "production": {
    "env": {
      "GRADLE_VERSION": "8.10.2",
+     "NODE_ENV": "production"
    }
  }
```

## ✅ Checklist

- [x] Detecção automática de ambiente implementada
- [x] Variável `__DEV__` configurada
- [x] EAS builds configurados com `NODE_ENV=production`
- [x] API Azure configurada: `https://apidover.azurewebsites.net`
- [x] Logs de debug adicionados
- [x] Documentação criada

## 🚨 Importante

**NUNCA** altere manualmente `ACTIVE_PROFILE` no código. O sistema detecta automaticamente:

- **Expo Go / `npm start`**: Sempre LOCAL
- **Build EAS (preview/production)**: Sempre PRODUCTION

## 📞 Suporte

Em caso de problemas:

1. Verifique os logs ao iniciar o app
2. Confirme que a build foi feita com perfil correto
3. Teste a API manualmente: `https://apidover.azurewebsites.net/health`
