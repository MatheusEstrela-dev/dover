# Guia do Reactotron - Dover Mobile

**Reactotron** é uma ferramenta desktop para debug de aplicações React Native. Ela permite visualizar logs, state, chamadas de API, AsyncStorage e muito mais em tempo real.

---

## 📥 Instalação do Reactotron Desktop

### 1. Download

Baixe a versão mais recente para seu sistema operacional:

**👉 [Download Reactotron](https://github.com/infinitered/reactotron/releases)**

- **Windows**: `Reactotron-Setup-x.x.x.exe`
- **macOS**: `Reactotron-x.x.x.dmg`
- **Linux**: `Reactotron-x.x.x.AppImage`

### 2. Instalação

- **Windows**: Execute o instalador e siga as instruções
- **macOS**: Arraste o Reactotron para a pasta Applications
- **Linux**: Dê permissão de execução e rode: `chmod +x Reactotron-*.AppImage && ./Reactotron-*.AppImage`

---

## 🚀 Configuração

### 1. Verificar IP configurado

O Reactotron já está configurado para usar o mesmo IP detectado automaticamente pelo script `detect-ip.js`.

```bash
npm run detect-ip
```

**Saída esperada:**
```
🌐 Endereço IP detectado:
   Interface: Ethernet 5
   IP: 192.168.0.12

✅ Arquivo de configuração criado
   URL da API: http://192.168.0.12:8000
```

Este IP será usado tanto para a API quanto para o Reactotron.

### 2. Abrir Reactotron Desktop

1. Abra o aplicativo **Reactotron** no seu computador
2. O Reactotron ficará ouvindo na porta **9090**
3. Aguarde a conexão do app mobile

### 3. Iniciar o app mobile

```bash
npm start
```

Quando o app iniciar, você verá no console:

```
🔧 Reactotron configurado!
   Host: 192.168.0.12:9090
   Abra o Reactotron Desktop para visualizar logs
```

### 4. Verificar conexão

No **Reactotron Desktop**, você verá:

```
✅ Dover Mobile connected
```

Se não conectar automaticamente, verifique:
- ✅ Reactotron Desktop está aberto
- ✅ Firewall permite porta 9090
- ✅ Smartphone e PC na mesma rede
- ✅ IP está correto em `api.config.js`

---

## 🎯 Funcionalidades

### 1. **Timeline** (Linha do tempo)

Visualize todos os eventos do app em ordem cronológica:
- 📝 Logs personalizados
- 🌐 Chamadas de API (request/response)
- 🧭 Navegação entre telas
- ❌ Erros e exceções
- ✅ Operações bem-sucedidas

### 2. **State** (Monitoramento de estado)

**Nota:** Para monitorar Redux/MobX, configuração adicional é necessária.

Para state local do React, use logs customizados:

```typescript
// No componente
const [user, setUser] = useState(null);

useEffect(() => {
  if (__DEV__ && (global as any).Reactotron) {
    (global as any).Reactotron.log('User state changed:', user);
  }
}, [user]);
```

### 3. **AsyncStorage**

Veja e edite dados salvos no AsyncStorage em tempo real:
- Tokens de autenticação
- Preferências do usuário
- Cache local

**Aba:** `AsyncStorage` no Reactotron Desktop

### 4. **Network** (Requisições HTTP)

Monitore todas as chamadas de API automaticamente:
- Método HTTP (GET, POST, PUT, DELETE)
- URL completa
- Request body
- Response status e data
- Tempo de resposta

Já configurado no `api.ts`! Todas as chamadas via `apiClient` serão logadas.

### 5. **Custom Logs**

O Dover Mobile tem helpers customizados:

```typescript
// Importar o Reactotron
const Reactotron = (global as any).Reactotron;

// Log simples
Reactotron?.log('Mensagem qualquer', { dados: 'aqui' });

// Log de sucesso
Reactotron?.success('Operação bem-sucedida!', resultado);

// Log de erro
Reactotron?.error('Algo deu errado', erro);

// Log de API call
Reactotron?.apiCall('POST', '/auth/login', { username: 'admin' });

// Log de navegação
Reactotron?.navigation('LoginScreen', { userId: 123 });
```

---

## 📋 Exemplos de Uso

### Exemplo 1: Debugar Login

```typescript
// LoginScreen.tsx
const handleLogin = async () => {
  try {
    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.log('Iniciando login...', { username });
    }

    const response = await login(username, password);

    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.success('Login bem-sucedido!', response);
    }

    navigation.navigate('Home');
  } catch (error) {
    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.error('Erro no login', error);
    }
  }
};
```

**No Reactotron Desktop, você verá:**
```
📝 LOG: Iniciando login... { username: 'admin' }
🌐 API CALL: POST /auth/login
✅ SUCCESS: 200 /auth/login
✅ SUCCESS: Login bem-sucedido! { access_token: '...', token_type: 'bearer' }
🧭 NAVIGATION: → Home
```

### Exemplo 2: Debugar State

```typescript
// AuthContext.tsx
const [user, setUser] = useState<User | null>(null);

useEffect(() => {
  if (__DEV__ && (global as any).Reactotron) {
    (global as any).Reactotron.log('User state updated:', {
      isAuthenticated: !!user,
      userName: user?.name,
      userRole: user?.role,
    });
  }
}, [user]);
```

### Exemplo 3: Monitorar AsyncStorage

```typescript
// Salvar dados
await AsyncStorage.setItem('user_preferences', JSON.stringify(preferences));

// Ver no Reactotron Desktop
// Aba: AsyncStorage → Procurar por 'user_preferences'
```

---

## 🔧 Troubleshooting

### ❌ Reactotron não conecta

**1. Verificar firewall:**

No Windows, abra uma exceção para porta 9090:

```powershell
# PowerShell (Administrador)
New-NetFirewallRule -DisplayName "Reactotron" -Direction Inbound -LocalPort 9090 -Protocol TCP -Action Allow
```

**2. Verificar IP:**

Confirme que o IP em `api.config.js` está correto:

```bash
npm run detect-ip
```

**3. Reiniciar Reactotron Desktop:**

Feche e abra o Reactotron Desktop novamente.

**4. Limpar cache do app:**

```bash
npx expo start --clear
```

### ❌ Logs não aparecem

**Certifique-se de que está em modo desenvolvimento:**

```typescript
if (__DEV__) {
  // Código com Reactotron
}
```

**Verifique se o Reactotron foi importado:**

```typescript
// App.tsx (já configurado)
if (__DEV__) {
  require('./src/config/ReactotronConfig');
}
```

### ❌ AsyncStorage não aparece

O AsyncStorage só aparece depois de **salvar** algo. Verifique se o app está salvando dados:

```typescript
await AsyncStorage.setItem('test', 'value');
```

Depois, vá na aba `AsyncStorage` no Reactotron.

---

## 💡 Dicas e Boas Práticas

### 1. Use logs descritivos

❌ **Ruim:**
```typescript
Reactotron.log('data', data);
```

✅ **Bom:**
```typescript
Reactotron.log('User fetched from API:', {
  userId: data.id,
  userName: data.name,
  timestamp: new Date().toISOString(),
});
```

### 2. Sempre verifique `__DEV__`

Nunca deixe código do Reactotron em produção:

```typescript
if (__DEV__ && (global as any).Reactotron) {
  (global as any).Reactotron.log('Debug info');
}
```

### 3. Use helpers customizados

Prefira os helpers ao invés de `console.log`:

```typescript
// ❌ Não
console.log('API call');

// ✅ Sim
Reactotron?.apiCall('GET', '/users');
```

### 4. Categorize seus logs

Use nomes descritivos no primeiro parâmetro:

```typescript
Reactotron?.log('AUTH: Token refreshed', newToken);
Reactotron?.log('NAV: User navigated to Profile', { userId });
Reactotron?.log('DATA: Products loaded', products.length);
```

### 5. Inspecione objetos complexos

O Reactotron permite expandir objetos:

```typescript
Reactotron?.log('Full user object:', user);
// Clique no objeto no Reactotron para expandir todas as propriedades
```

---

## 🎓 Recursos Adicionais

### Documentação Oficial
- [Reactotron GitHub](https://github.com/infinitered/reactotron)
- [Reactotron Docs](https://docs.infinite.red/reactotron/)

### Plugins Adicionais

Se você adicionar Redux ou MobX no futuro, instale os plugins:

```bash
# Redux
npm install --save-dev reactotron-redux

# MobX
npm install --save-dev reactotron-mst
```

---

## ✅ Checklist de Configuração

- [ ] Reactotron Desktop instalado
- [ ] Firewall permite porta 9090
- [ ] IP detectado com `npm run detect-ip`
- [ ] App mobile iniciado com `npm start`
- [ ] Reactotron Desktop aberto
- [ ] Conexão estabelecida (mensagem "Dover Mobile connected")
- [ ] Logs aparecendo na timeline
- [ ] AsyncStorage visível (após salvar algo)
- [ ] Network requests sendo capturadas

---

**Pronto!** Agora você tem um poderoso debugger visual para o Dover Mobile. 🎉

Use o Reactotron para:
- 🐛 Debugar bugs mais rapidamente
- 📊 Entender o fluxo de dados do app
- 🌐 Monitorar chamadas de API
- 💾 Inspecionar dados salvos localmente
- 🧭 Rastrear navegação entre telas

**Happy debugging!** 🔍
