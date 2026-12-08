# 🔧 Solução: Erro "Unable to resolve expo-auth-session/providers/google"

## ❌ Erro
```
Unable to resolve "expo-auth-session/providers/google" from "src\hooks\useOAuth.ts"
```

## ✅ Solução Aplicada

1. ✅ Verificado que o pacote `expo-auth-session@7.0.8` está instalado
2. ✅ Confirmado que os arquivos `google.js` e `facebook.js` existem em `node_modules/expo-auth-session/providers`
3. ✅ Limpado cache do Expo (`.expo` e `node_modules/.cache`)
4. ✅ Reinstalado dependências

## 🚀 Próximos Passos

**Reinicie o servidor Metro com cache limpo:**

```bash
npx expo start --clear
```

Ou pare o servidor atual (Ctrl+C) e inicie novamente:

```bash
npm start
```

## 🔍 Se o erro persistir

1. **Limpar cache do Watchman** (se instalado):
   ```bash
   watchman watch-del-all
   ```

2. **Reinstalar node_modules completamente**:
   ```bash
   Remove-Item -Recurse -Force node_modules
   npm install
   ```

3. **Verificar se o import está correto**:
   ```typescript
   // Forma atual (correta):
   import * as Google from 'expo-auth-session/providers/google';
   import * as Facebook from 'expo-auth-session/providers/facebook';
   ```

4. **Verificar versão do Expo SDK**:
   ```bash
   npx expo --version
   ```
   Deve ser compatível com `expo-auth-session@7.0.8`

## 📝 Nota

O pacote está instalado corretamente. O problema geralmente é cache do Metro bundler. 
Reiniciar com `--clear` deve resolver.

