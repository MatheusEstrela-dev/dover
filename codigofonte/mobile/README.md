# Dover Mobile 📱 - Expo SDK 54

Aplicação mobile do projeto Dover - Marketplace de Serviços.

Desenvolvido com **React Native** + **Expo SDK 54** para facilitar testes via QR Code.

## 🚀 Tecnologias

- **Expo SDK 54** (atualizado!)
- **React 19.1**
- **React Native 0.81**
- **React Navigation 7**
- **TypeScript 5.9**
- **Axios** (comunicação com API REST/GraphQL)

## 📋 Pré-requisitos

- Node.js >= 18
- npm ou yarn
- **Expo Go SDK 54** no smartphone ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) | [iOS](https://apps.apple.com/app/expo-go/id982107779))
- Backend Dover rodando

## 🔧 Instalação e Configuração

### 1. Instalar dependências

```bash
cd codigofonte/mobile
npm install --legacy-peer-deps
```

### 2. Detectar IP automaticamente ✨

**Novidade!** Não é mais necessário configurar o IP manualmente. O projeto detecta automaticamente:

```bash
npm run detect-ip
```

**Exemplo de saída:**
```
🌐 Endereço IP detectado:
   Interface: Ethernet 5
   IP: 192.168.0.12

✅ Arquivo de configuração criado
   URL da API: http://192.168.0.12:8000
```

Isso cria o arquivo `api.config.js` com o IP da sua máquina.

### 3. Iniciar o app

```bash
npm start
```

O script automaticamente:
1. Detecta o IP da sua máquina
2. Inicia o Expo em modo LAN
3. Exibe o QR Code para escanear

## 📲 Como usar no smartphone

### Passo 1: Instalar Expo Go SDK 54

Baixe a versão mais recente do Expo Go:
- [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
- [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

### Passo 2: Conectar à mesma rede

**IMPORTANTE:** Smartphone e computador devem estar na **mesma rede Wi-Fi**.

### Passo 3: Iniciar e escanear

```bash
npm start
```

1. Abra o app **Expo Go** no smartphone
2. Escaneie o QR Code que aparece no terminal ou navegador
3. Aguarde o bundle carregar

### Passo 4: Fazer login

Use as credenciais padrão:
- **Usuário:** `admin`
- **Senha:** `admin123`

## 🌐 Configuração Multi-desenvolvedor

Cada membro da equipe tem um IP diferente. O sistema detecta automaticamente!

### Para cada desenvolvedor:

1. **Clone o repositório**
2. **Instale as dependências:**
   ```bash
   npm install --legacy-peer-deps
   ```
3. **Inicie o projeto:**
   ```bash
   npm start  # Detecta IP automaticamente antes de iniciar
   ```

**Importante:** O arquivo `api.config.js` **NÃO deve ser commitado** (já está no `.gitignore`), pois cada desenvolvedor terá um IP diferente.

### Se precisar redetectar o IP:

```bash
npm run detect-ip
```

### Configuração manual (fallback):

Se a detecção automática falhar, edite `src/services/api.ts`:

```typescript
const API_URL = __DEV__
  ? 'http://SEU_IP_AQUI:8000'
  : 'https://api.dover.com.br';
```

**Como descobrir seu IP manualmente:**

```bash
# Windows
ipconfig

# Linux/Mac
ifconfig
# ou
ip addr show
```

Procure pelo IPv4 da sua rede Wi-Fi/Ethernet (ex: `192.168.x.x` ou `10.x.x.x`).

## 🏗️ Estrutura do Projeto

```
mobile/
├── scripts/
│   └── detect-ip.js          # Script de detecção automática de IP ✨
├── src/
│   ├── screens/              # Telas do app
│   │   ├── LoginScreen.tsx
│   │   └── HomeScreen.tsx
│   ├── navigation/           # Configuração de rotas
│   │   └── index.tsx
│   ├── services/             # Comunicação com API
│   │   └── api.ts            # Cliente HTTP/GraphQL com IP auto-detectado
│   ├── context/              # Contextos globais
│   │   └── AuthContext.tsx
│   └── components/           # Componentes reutilizáveis
├── api.config.js             # 🔄 Gerado automaticamente (NÃO commitar)
├── App.tsx                   # Componente raiz
├── app.json                  # Configurações Expo
├── tsconfig.json
└── package.json
```

## 🔑 Autenticação

O app usa JWT tokens com o backend FastAPI:

- **Login:** `POST /auth/login`
- **Registro:** `POST /auth/register`
- **Usuário atual:** `GET /auth/me` (requer token)

### Fluxo:
1. Login retorna JWT token
2. Token armazenado no AsyncStorage
3. Requisições incluem `Authorization: Bearer <token>`

## 📱 Funcionalidades

- ✅ Tela de Login com validação
- ✅ Tela Home com dados do usuário
- ✅ Autenticação JWT
- ✅ Context API para estado global
- ✅ Integração com backend GraphQL + REST
- ✅ Armazenamento local (AsyncStorage)
- ✅ Navegação entre telas
- ✅ Pull to refresh
- ✅ Logs de debug detalhados
- ✅ Mensagens de erro descritivas
- ✅ **Detecção automática de IP** ✨

## 🔄 Scripts Disponíveis

| Script | Descrição |
|--------|-----------|
| `npm run detect-ip` | Detecta IP e cria api.config.js |
| `npm start` | Detecta IP automaticamente e inicia Expo (LAN) |
| `npm run start:tunnel` | Inicia em modo tunnel (funciona em qualquer rede) |
| `npm run start:local` | Inicia apenas para emulador local |
| `npm run android` | Abre no emulador Android |
| `npm run ios` | Abre no simulador iOS (somente macOS) |
| `npm run web` | Abre versão web no navegador |

## 🐛 Troubleshooting

### ❌ Erro: "Network Error" ao fazer login

**Causa:** Smartphone não consegue conectar ao backend

**Soluções:**

1. **Verifique se backend está rodando:**
   ```bash
   cd codigofonte
   docker ps | grep dover-backend
   ```

2. **Confirme mesma rede Wi-Fi:**
   - Smartphone e PC devem estar na mesma rede

3. **Redetecte o IP:**
   ```bash
   npm run detect-ip
   npm start
   ```

4. **Teste no navegador do smartphone:**
   - Abra: `http://SEU_IP:8000/health`
   - Deve mostrar a página de status

5. **Verifique firewall:**
   - Windows: Permitir porta 8000
   - Ver guia: [NETWORK_TROUBLESHOOTING.md](./NETWORK_TROUBLESHOOTING.md)

### ❌ Erro: "api.config.js não encontrado"

**Solução:**
```bash
npm run detect-ip
```

### ❌ IP detectado está incorreto

O script prioriza redes privadas (192.168.x.x, 10.x.x.x) e ignora redes virtuais (Docker, VirtualBox).

**Se detectou o IP errado:**

1. Execute manualmente e veja as opções:
   ```bash
   npm run detect-ip
   ```

2. Edite `api.config.js` manualmente:
   ```javascript
   HOST_IP: '192.168.X.X',  // Seu IP correto
   ```

### ❌ Cache do Expo

```bash
npx expo start --clear
```

### ❌ Porta 19000 em uso

```bash
# Windows
taskkill /F /IM node.exe

# Linux/Mac
pkill -f "expo start"
```

Depois reinicie:
```bash
npm start
```

### ❌ "Unable to resolve module"

```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
npx expo start --clear
```

## 🌐 Usando Modo Tunnel

Se tiver problemas de rede complexos, use o modo tunnel:

```bash
npm run start:tunnel
```

**Vantagens:**
- ✅ Funciona em redes diferentes
- ✅ Bypass de firewall
- ✅ Funciona com VPN

**Desvantagens:**
- ❌ Mais lento
- ❌ Requer internet

## 🧪 Testando em Diferentes Dispositivos

### Smartphone físico (Recomendado)
```bash
npm start
# Escanear QR Code com Expo Go
```

### Emulador Android
```bash
npm run android
```

### Simulador iOS (somente macOS)
```bash
npm run ios
```

### Navegador Web
```bash
npm run web
```

## 📦 Build para Produção

### Android (APK)
```bash
npx eas build --platform android
```

### iOS (IPA)
```bash
npx eas build --platform ios
```

## 🔄 Próximas Features

- [ ] Tela de cadastro de usuário
- [ ] Listagem de serviços/produtos
- [ ] Busca e filtros avançados
- [ ] Chat entre usuários
- [ ] Notificações push
- [ ] Perfil do usuário editável
- [ ] Sistema de avaliações
- [ ] Modo offline com sync

## 📚 Documentação

- [Expo SDK 54 Docs](https://docs.expo.dev/)
- [React Native 0.81 Docs](https://reactnative.dev/)
- [React Navigation 7](https://reactnavigation.org/)
- [Dover API Docs](../backend/README.md)

## 🤝 Contribuindo

1. Crie uma branch: `git checkout -b feature/minha-feature`
2. Commit: `git commit -m 'feat: adiciona nova feature'`
3. Push: `git push origin feature/minha-feature`
4. Abra um Pull Request

## 📄 Licença

Este projeto é parte do sistema Dover ERP.

---

**Desenvolvido com ❤️ pela equipe Dover**

**Expo SDK 54** | **React Native 0.81** | **TypeScript 5.9**
