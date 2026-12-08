# 🧪 Instruções para Usar a Collection do Postman

> **📋 ATUALIZAÇÃO**: Esta collection foi expandida! Veja o **[Guia Completo](POSTMAN_COLLECTION_GUIDE.md)** para a versão mais recente com 50+ testes.

## 📥 Como Importar a Collection

### Método 1: Importar arquivo JSON

1. **Abra o Postman**
2. **Clique em "Import"** (botão no canto superior esquerdo)
3. **Selecione "File"**
4. **Navegue até:** `codigofonte/templates/postman.json`
5. **Clique em "Import"**

### Método 2: Copiar e colar

1. **Abra o arquivo:** `codigofonte/templates/postman.json`
2. **Copie todo o conteúdo**
3. **No Postman, clique em "Import" → "Raw text"**
4. **Cole o conteúdo e clique em "Continue"**

## 🌍 Configurar Environment

### Criar Environment

1. **Clique no ícone de "Environment"** (canto superior direito)
2. **Clique em "+" para criar novo environment**
3. **Nome:** `Dover API`
4. **Adicione as variáveis:**

| Variable      | Initial Value           | Current Value           |
| ------------- | ----------------------- | ----------------------- |
| `base_url`    | `http://localhost:8000` | `http://localhost:8000` |
| `admin_token` | (deixe vazio)           | (deixe vazio)           |
| `user_token`  | (deixe vazio)           | (deixe vazio)           |

5. **Clique em "Save"**
6. **Selecione o environment "Dover API"** no dropdown

## 🚀 Executar Testes

### Método 1: Executar Individualmente

1. **Selecione uma requisição**
2. **Clique em "Send"**
3. **Veja os resultados dos testes na aba "Test Results"**

### Método 2: Collection Runner (Recomendado)

1. **Clique com botão direito na collection "Dover API - Auth Tests"**
2. **Selecione "Run collection"**
3. **Configure:**
   - **Environment:** Dover API
   - **Iterations:** 1
   - **Delay:** 500ms (recomendado)
4. **Clique em "Run Dover API - Auth Tests"**

## 📊 Entendendo os Resultados

### ✅ Testes de Sucesso (Passed)

- **Status code is 200/201:** API respondeu corretamente
- **Token is present:** Token JWT foi gerado
- **User role is admin/user:** Role correto identificado
- **Required fields present:** Campos obrigatórios retornados

### ❌ Testes de Falha Esperada (Passed)

- **Status code is 401/403:** Acesso negado conforme esperado
- **Invalid credentials:** Credenciais inválidas rejeitadas
- **Access denied:** Usuário sem permissão bloqueado

### 🔴 Testes Falhando (Failed)

Se algum teste falhar inesperadamente:

1. **Verifique se o servidor está rodando:** `http://localhost:8000`
2. **Confirme se o environment está selecionado**
3. **Verifique se as variáveis de token foram salvas**

## 📋 Sequência de Testes

A collection foi organizada na seguinte ordem:

### 1. **Login Admin**

- ✅ Faz login com admin
- ✅ Salva token admin
- ✅ Testa se token é válido

### 2. **Get User Profile**

- ✅ Usa token admin
- ✅ Verifica dados do usuário
- ✅ Confirma role admin

### 3. **Admin Only Route**

- ✅ Acessa rota exclusiva de admin
- ✅ Verifica permissão de acesso
- ✅ Valida resposta da rota

### 4. **Register New User**

- ✅ Cria usuário comum
- ✅ Verifica dados retornados
- ✅ Confirma que senha não é retornada

### 5. **Login New User**

- ✅ Faz login com usuário comum
- ✅ Salva token do usuário
- ✅ Valida token gerado

### 6. **User Area (Common User)**

- ✅ Acessa área do usuário
- ✅ Verifica permissão de acesso
- ✅ Confirma role user

### 7. **User Try Admin Route (Should Fail)**

- ✅ Usuário comum tenta acessar rota admin
- ✅ **Deve falhar com 403**
- ✅ Valida mensagem de erro

### 8. **Invalid Login (Should Fail)**

- ✅ Tenta login com senha errada
- ✅ **Deve falhar com 401**
- ✅ Valida mensagem de erro

### 9. **No Token Access (Should Fail)**

- ✅ Tenta acessar rota sem token
- ✅ **Deve falhar com 403**
- ✅ Valida rejeição de acesso

## 🔧 Solução de Problemas

### ❌ "Could not get response"

**Causa:** Servidor não está rodando
**Solução:**

```bash
cd codigofonte/backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### ❌ "Token is not present"

**Causa:** Login falhou ou token não foi salvo
**Solução:**

1. Execute "Login Admin" primeiro
2. Verifique se environment está selecionado
3. Veja o console do Postman para logs

### ❌ "Status code is 401" (inesperado)

**Causa:** Token expirou ou é inválido
**Solução:**

1. Execute novamente "Login Admin"
2. Verifique se token foi salvo no environment
3. Token expira em 30 minutos

### ❌ "User role is not admin"

**Causa:** Usuário admin não foi criado
**Solução:**

1. Reinicie o servidor
2. Verifique logs do servidor
3. Confirme conexão com MongoDB

## 📈 Interpretando Relatório do Runner

### Resumo Esperado:

- **Total Requests:** 9
- **Total Tests:** ~25
- **Passed:** ~25 (100%)
- **Failed:** 0
- **Skipped:** 0

### Tempo de Execução:

- **Tempo total:** ~3-5 segundos
- **Tempo médio por request:** ~500ms

## 🎯 Casos de Teste Cobertos

### ✅ Autenticação

- [x] Login com credenciais válidas
- [x] Login com credenciais inválidas
- [x] Geração de token JWT
- [x] Validação de token

### ✅ Autorização

- [x] Acesso admin a rota admin
- [x] Acesso user a rota user
- [x] Bloqueio user em rota admin
- [x] Bloqueio sem token

### ✅ Registro

- [x] Criação de usuário
- [x] Validação de dados
- [x] Segurança (senha não retornada)

### ✅ Segurança

- [x] Criptografia de senhas
- [x] Expiração de tokens
- [x] Controle de acesso por roles
- [x] Validação de entrada

## 📝 Logs e Debugging

### Console do Postman

Para ver logs detalhados:

1. **Abra "Console"** (View → Show Postman Console)
2. **Execute os testes**
3. **Veja logs de:**
   - Tokens salvos
   - Respostas da API
   - Erros de conexão

### Logs do Servidor

Monitore o terminal do servidor para:

```
✅ Usuário admin criado: username=admin, password=admin123
🔄 X usuários migrados com sucesso!
✅ Conectado ao MongoDB (azure) - Database: Dover
```

---

**🎉 Com essa collection, você pode validar completamente o sistema de autenticação JWT!**
