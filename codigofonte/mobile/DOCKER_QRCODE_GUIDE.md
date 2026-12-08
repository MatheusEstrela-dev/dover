# Guia: Executar Dover Mobile via Docker + QR Code 📱

Este guia mostra como iniciar o app mobile Dover usando Docker e testar no smartphone via QR Code.

## 📋 Pré-requisitos

### No Computador

- Docker e Docker Compose instalados
- Git
- Smartphone na **mesma rede Wi-Fi** do computador

### No Smartphone

- App **Expo Go** instalado:
  - [Android - Google Play](https://play.google.com/store/apps/details?id=host.exp.exponent)
  - [iOS - App Store](https://apps.apple.com/app/expo-go/id982107779)

## 🚀 Passo a Passo Completo

### 1. Descobrir o IP Local do Computador

O smartphone precisa acessar o backend pela rede local.

**Windows:**
```bash
ipconfig
```
Procure por "Endereço IPv4" em "Adaptador de Rede sem Fio" (geralmente `192.168.x.x` ou `10.0.x.x`)

**Linux/macOS:**
```bash
ifconfig
# ou
ip addr show
```
Procure por `inet` seguido de `192.168.x.x` ou `10.0.x.x`

**Exemplo de saída:**
```
Adaptador de Rede sem Fio:
   Endereço IPv4: 192.168.1.100  👈 ESTE É O IP
```

### 2. Configurar o IP no Código

Edite o arquivo `codigofonte/mobile/src/services/api.ts`:

```typescript
// ANTES
const API_URL = __DEV__
  ? 'http://192.168.1.100:8000'  // ❌ IP de exemplo
  : 'https://api.dover.com.br';

// DEPOIS (com seu IP)
const API_URL = __DEV__
  ? 'http://192.168.1.150:8000'  // ✅ SEU IP aqui
  : 'https://api.dover.com.br';
```

### 3. Iniciar Backend via Docker

O backend precisa estar rodando para o app funcionar:

```bash
# Navegar para a pasta do projeto
cd codigofonte

# Iniciar todos os serviços com Docker Compose
docker-compose --profile dev up -d

# Verificar se backend iniciou corretamente
docker ps

# Testar se backend está acessível
curl http://192.168.1.150:8000/health  # Usar SEU IP
```

**Saída esperada:**
```json
{"status":"healthy","database":"connected"}
```

### 4. Iniciar o App Mobile

**Opção A: Com Docker (Recomendado)**

Crie um `Dockerfile` para o mobile (se não existir):

```dockerfile
# codigofonte/mobile/Dockerfile
FROM node:18-alpine

WORKDIR /app

# Instalar Expo CLI globalmente
RUN npm install -g expo-cli

# Copiar package.json
COPY package*.json ./

# Instalar dependências
RUN npm install

# Copiar código fonte
COPY . .

# Expor portas do Expo
EXPOSE 19000 19001 19002

# Iniciar Expo em modo tunnel (para QR Code funcionar)
CMD ["npx", "expo", "start", "--tunnel", "--host", "0.0.0.0"]
```

Adicione ao `docker-compose.yml`:

```yaml
# Adicionar ao arquivo docker-compose.yml existente
services:
  # ... serviços existentes ...

  mobile:
    build:
      context: ./mobile
      dockerfile: Dockerfile
    container_name: dover-mobile
    ports:
      - "19000:19000"
      - "19001:19001"
      - "19002:19002"
    volumes:
      - ./mobile:/app
      - /app/node_modules
    networks:
      - dover-net
    environment:
      - EXPO_DEVTOOLS_LISTEN_ADDRESS=0.0.0.0
    stdin_open: true
    tty: true
```

Iniciar o container:

```bash
cd codigofonte
docker-compose up -d mobile

# Ver logs e QR Code
docker-compose logs -f mobile
```

**Opção B: Local (Sem Docker)**

```bash
cd codigofonte/mobile

# Instalar dependências (apenas primeira vez)
npm install

# Iniciar Expo
npm start

# Se QR Code não aparecer, force modo tunnel:
npm run start:tunnel
```

### 5. Conectar Smartphone ao App

1. **Abra o app Expo Go** no smartphone
2. **Escaneie o QR Code** que apareceu no terminal/navegador
3. App Dover Mobile será carregado no seu celular

**Dica:** No Expo Go, você pode:
- Agitar o celular para abrir menu de desenvolvedor
- Recarregar app (Shake > Reload)
- Habilitar Fast Refresh automático

### 6. Testar o App

No app mobile:

1. **Login**:
   - Usuário: `admin`
   - Senha: `admin123`

2. **Verificar conexão com API**:
   - Na tela Home, status deve mostrar "API Online"
   - Puxe para baixo para atualizar status

## 🔧 Comandos Docker Úteis

### Ver todos os serviços rodando
```bash
docker-compose ps
```

### Ver logs do mobile
```bash
docker-compose logs -f mobile
```

### Reiniciar apenas o mobile
```bash
docker-compose restart mobile
```

### Parar todos os serviços
```bash
docker-compose down
```

### Reconstruir imagem mobile
```bash
docker-compose build mobile
docker-compose up -d mobile
```

## 🐛 Troubleshooting

### Problema 1: QR Code não aparece

**Solução:**
```bash
# Usar modo tunnel (funciona mesmo em redes diferentes)
cd codigofonte/mobile
npx expo start --tunnel
```

### Problema 2: App não conecta na API

**Causa:** IP incorreto ou backend não está rodando

**Solução:**

1. Verificar se backend está ativo:
```bash
docker ps | grep dover-backend
```

2. Testar conexão do próprio computador:
```bash
curl http://192.168.1.150:8000/health  # Usar SEU IP
```

3. Testar conexão do smartphone:
- Abra navegador do celular
- Acesse: `http://192.168.1.150:8000/health`
- Deve retornar `{"status":"healthy"}`

4. Se não funcionar:
   - Verificar se celular e computador estão na **mesma rede Wi-Fi**
   - Desabilitar firewall temporariamente
   - Verificar se IP em `src/services/api.ts` está correto

### Problema 3: Erro "Network request failed"

**Causa:** Celular não consegue acessar o backend

**Solução:**

1. **Verificar CORS** no backend:

Edite `codigofonte/backend/app/main.py`:

```python
# Adicionar IP da rede local ao CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:19000",
        "http://192.168.1.0/24",  # Toda a rede local
        "*"  # ⚠️ Apenas para desenvolvimento
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

2. **Reiniciar backend:**
```bash
docker-compose restart backend
```

### Problema 4: Expo Go não carrega o app

**Solução:**

1. Verificar se portas estão abertas:
```bash
# No computador, verificar se portas estão em uso
netstat -ano | findstr :19000  # Windows
lsof -i :19000                 # Linux/Mac
```

2. Limpar cache do Expo:
```bash
cd codigofonte/mobile
rm -rf node_modules
npm install
npx expo start --clear
```

### Problema 5: Container mobile não inicia

**Solução:**

```bash
# Ver logs de erro
docker-compose logs mobile

# Reconstruir imagem
docker-compose build --no-cache mobile
docker-compose up -d mobile
```

## 📱 Testando em Rede Externa

Se você quiser testar o app fora da rede local (ex: dados móveis):

1. **Usar Expo Tunnel:**
```bash
cd codigofonte/mobile
npx expo start --tunnel
```

2. **Usar ngrok para expor backend:**
```bash
# Instalar ngrok
npm install -g ngrok

# Expor porta 8000
ngrok http 8000

# Copiar URL pública (ex: https://abc123.ngrok.io)
# Atualizar src/services/api.ts com essa URL
```

## ✅ Checklist de Verificação

Antes de escanear o QR Code, confirme:

- [ ] Backend está rodando (`docker ps`)
- [ ] Backend responde no navegador (`http://SEU_IP:8000/health`)
- [ ] IP correto configurado em `src/services/api.ts`
- [ ] Smartphone e computador na mesma rede Wi-Fi
- [ ] Expo Go instalado no smartphone
- [ ] Container mobile está ativo (`docker-compose ps`)
- [ ] QR Code visível no terminal

## 🎯 Fluxo Completo Resumido

```bash
# 1. Descobrir IP
ipconfig  # ou ifconfig

# 2. Configurar IP no código
# Editar mobile/src/services/api.ts

# 3. Iniciar backend
cd codigofonte
docker-compose --profile dev up -d

# 4. Iniciar mobile
docker-compose up -d mobile

# 5. Ver QR Code
docker-compose logs -f mobile

# 6. Escanear QR Code no Expo Go
```

## 📚 Recursos Adicionais

- [Expo Documentation](https://docs.expo.dev/)
- [Expo Go App](https://expo.dev/client)
- [React Native Networking](https://reactnative.dev/docs/network)
- [Docker Compose Networking](https://docs.docker.com/compose/networking/)

## 🆘 Suporte

Se encontrar problemas:

1. Verificar logs: `docker-compose logs -f mobile`
2. Verificar saúde da API: `curl http://SEU_IP:8000/health`
3. Limpar cache: `npx expo start --clear`
4. Reiniciar tudo: `docker-compose down && docker-compose --profile dev up -d`

---

**Desenvolvido com ❤️ pela equipe Dover**
