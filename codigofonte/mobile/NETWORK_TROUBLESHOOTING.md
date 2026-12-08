# Guia de Solução de Problemas de Rede - Dover Mobile (Expo SDK 54)

## Erro: "Network Error" ao fazer login

Se você está recebendo "Erro no login: Network Error", siga este guia passo a passo.

---

## 1️⃣ Verificar se o Backend está rodando

```bash
# No terminal/CMD do Windows, execute:
curl http://localhost:8000/health
```

✅ **Esperado:** HTML da página de status
❌ **Se falhar:** O backend não está rodando

### Iniciar o backend:
```bash
cd codigofonte
docker-compose up -d backend
```

---

## 2️⃣ Descobrir o IP correto da sua máquina

O IP `192.168.56.1` pode não ser o correto para sua rede Wi-Fi.

### No Windows (CMD ou PowerShell):
```cmd
ipconfig
```

Procure por **"Adaptador de Rede sem Fio Wi-Fi"** e anote o **IPv4**:
```
Adaptador de Rede sem Fio Wi-Fi:
   IPv4. . . . . . . . . . . . . . : 192.168.1.105  ← ESTE É SEU IP
```

**Exemplo de IPs comuns:**
- `192.168.1.x` (roteadores TP-Link, D-Link)
- `192.168.0.x` (roteadores Cisco, Netgear)
- `192.168.15.x` (roteadores Intelbras)
- `10.0.0.x` (redes corporativas)

---

## 3️⃣ Atualizar o código mobile com SEU IP

Edite o arquivo: `codigofonte/mobile/src/services/api.ts`

```typescript
const API_URL = __DEV__
  ? 'http://SEU_IP_AQUI:8000'  // ← Troque pelo IP que você descobriu
  : 'https://api.dover.com.br';
```

**Exemplo:**
```typescript
const API_URL = __DEV__
  ? 'http://192.168.1.105:8000'  // IP da rede Wi-Fi
  : 'https://api.dover.com.br';
```

---

## 4️⃣ Verificar se o Firewall está bloqueando

### Windows Firewall:

1. Abra **Configurações do Windows** → **Rede e Internet** → **Firewall do Windows Defender**
2. Clique em **"Configurações avançadas"**
3. Vá em **"Regras de Entrada"**
4. Procure por regras relacionadas a **"Docker"** ou **"Node.js"**
5. Se não existir, crie uma nova regra:
   - Tipo: Porta
   - Protocolo: TCP
   - Porta específica: 8000
   - Ação: Permitir conexão
   - Nome: "Dover API - Porta 8000"

### Teste rápido (desabilitar firewall temporariamente):
```powershell
# Execute como Administrador
Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled False

# Teste o app mobile

# IMPORTANTE: Reabilite depois!
Set-NetFirewallProfile -Profile Domain,Public,Private -Enabled True
```

---

## 5️⃣ Verificar se smartphone e PC estão na mesma rede

### ✅ Ambos devem estar conectados:
- Na **mesma rede Wi-Fi** (mesmo nome/SSID)
- **NÃO use:** Dados móveis, VPN, hotspot

### Como verificar:
1. **No smartphone:**
   - Configurações → Wi-Fi
   - Anote o nome da rede (ex: "MinhaWiFi")

2. **No PC:**
   ```cmd
   netsh wlan show interfaces
   ```
   - Verifique se o SSID é o mesmo

---

## 6️⃣ Testar conectividade do smartphone

### Opção 1: Abrir navegador no smartphone
Abra o navegador e acesse:
```
http://SEU_IP:8000/health
```

**Exemplo:** `http://192.168.1.105:8000/health`

✅ **Esperado:** Página HTML com status dos serviços
❌ **Se falhar:** Problema de rede/firewall

### Opção 2: Usar app de teste de rede
Instale **"Network Analyzer"** ou **"Fing"** e faça ping para o IP do PC.

---

## 7️⃣ Atualizar CORS no backend (se necessário)

Edite: `codigofonte/.env`

```bash
# Adicione a faixa de IPs da sua rede
CORS_ORIGINS=http://localhost:3000,http://localhost:19000,http://192.168.1.0:19000,http://192.168.1.105:19000
```

Reinicie o backend:
```bash
docker-compose restart backend
```

---

## 8️⃣ Recarregar o app Expo

Após fazer as alterações:

1. **Pare o Expo** (Ctrl+C no terminal)
2. **Limpe o cache:**
   ```bash
   cd codigofonte/mobile
   npx expo start --clear
   ```
3. **Abra o app no smartphone** e escaneie o novo QR Code

---

## 🔍 Logs de Debug

Os logs agora mostram informações detalhadas. Observe o console do Expo:

```
🌐 API_URL configurada: http://192.168.1.105:8000
🔐 REST_ENDPOINT: http://192.168.1.105:8000/auth
📤 Requisição: POST /auth/login
```

Se aparecer:
```
❌ Erro na resposta: Network Error
📋 Sem resposta do servidor
```

**Causa:** Smartphone não consegue alcançar o servidor (firewall/rede diferente)

---

## ✅ Teste Final

### Credenciais padrão:
- **Usuário:** `admin`
- **Senha:** `admin123`

Se o login funcionar, você verá:
```
✅ Login bem-sucedido!
```

---

## 🆘 Ainda com problemas?

### Alternativa: Use Expo Tunnel

Se a configuração de rede for muito complexa, use o modo tunnel:

```bash
cd codigofonte/mobile
npx expo start --tunnel
```

O Expo criará um túnel via internet (mais lento, mas funciona em qualquer rede).

---

## 📝 Checklist Rápido

- [ ] Backend rodando (`docker ps | grep backend`)
- [ ] IP correto descoberto (`ipconfig`)
- [ ] Código mobile atualizado com o IP correto
- [ ] Firewall permite porta 8000
- [ ] Smartphone e PC na mesma rede Wi-Fi
- [ ] Teste de conectividade funcionando (navegador no smartphone)
- [ ] CORS configurado no `.env`
- [ ] Backend reiniciado após mudanças
- [ ] Expo cache limpo (`npx expo start --clear`)
- [ ] QR Code escaneado novamente

---

## 🔧 Comandos Úteis

```bash
# Ver IP do PC (Windows)
ipconfig | findstr "IPv4"

# Testar API localmente
curl http://localhost:8000/auth/login -X POST -H "Content-Type: application/json" -d "{\"username\":\"admin\",\"password\":\"admin123\"}"

# Ver logs do backend
docker logs dover-backend --tail 50

# Reiniciar tudo
cd codigofonte
docker-compose restart backend
npx expo start --clear
```
