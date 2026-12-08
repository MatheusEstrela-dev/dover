# 🔐 Guia de Testes de Autenticação no Postman

## Sistema de Autenticação JWT Implementado

O sistema foi implementado com sucesso e inclui:

- ✅ **Autenticação JWT** com 2 tipos de usuário: `admin` e `user`
- ✅ **Sistema de autorização** com rotas diferentes para cada tipo
- ✅ **Login e logout** com validação completa
- ✅ **Rotas protegidas** com validação de token JWT
- ✅ **Usuário admin padrão** criado automaticamente
- ✅ **Integração com tabela `users` existente** no MongoDB
- ✅ **Migração automática** de usuários existentes
- ✅ **Estrutura organizada** na pasta `/auth`

## 🚀 Como Iniciar o Servidor

```bash
cd codigofonte/backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

O servidor estará disponível em: `http://localhost:8000`

## 📋 Endpoints Disponíveis

### 1. **Informações Gerais**

- **GET** `http://localhost:8000/` - Informações da API
- **GET** `http://localhost:8000/health` - Status do servidor
- **GET** `http://localhost:8000/docs` - Documentação Swagger

### 2. **Autenticação**

#### 🔑 Login (JSON)

- **POST** `http://localhost:8000/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

#### 🔑 Login OAuth2 (Form Data)

- **POST** `http://localhost:8000/auth/token`
- **Headers:** `Content-Type: application/x-www-form-urlencoded`
- **Body (form-data):**
  - `username`: admin
  - `password`: admin123

#### 📝 Registro de Usuário

- **POST** `http://localhost:8000/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**

```json
{
  "username": "usuario1",
  "email": "usuario1@example.com",
  "full_name": "Usuário Teste",
  "password": "senha123",
  "role": "user"
}
```

### 3. **Rotas Protegidas**

#### 👤 Perfil do Usuário

- **GET** `http://localhost:8000/auth/me`
- **Headers:** `Authorization: Bearer SEU_TOKEN_AQUI`

#### 🔒 Rota Protegida Geral

- **GET** `http://localhost:8000/auth/protected`
- **Headers:** `Authorization: Bearer SEU_TOKEN_AQUI`

#### 👥 Área do Usuário (User ou Admin)

- **GET** `http://localhost:8000/auth/user-area`
- **Headers:** `Authorization: Bearer SEU_TOKEN_AQUI`

#### 🛡️ Apenas Admin

- **GET** `http://localhost:8000/auth/admin-only`
- **Headers:** `Authorization: Bearer SEU_TOKEN_AQUI`

#### 📋 Listar Usuários (Admin)

- **GET** `http://localhost:8000/auth/users`
- **Headers:** `Authorization: Bearer SEU_TOKEN_AQUI`

## 🧪 Passo a Passo para Testar no Postman

### Passo 1: Login e Obter Token

1. **Criar nova requisição POST**
2. **URL:** `http://localhost:8000/auth/login`
3. **Headers:**
   - `Content-Type: application/json`
4. **Body (raw JSON):**

```json
{
  "username": "admin",
  "password": "admin123"
}
```

5. **Enviar requisição**
6. **Copiar o `access_token` da resposta**

**Resposta esperada:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "token_type": "bearer"
}
```

### Passo 2: Testar Rota Protegida

1. **Criar nova requisição GET**
2. **URL:** `http://localhost:8000/auth/me`
3. **Headers:**
   - `Authorization: Bearer SEU_TOKEN_AQUI`
4. **Enviar requisição**

**Resposta esperada:**

```json
{
  "id": "...",
  "name": "Administrador Dover",
  "email": "admin@dover.com",
  "username": "admin",
  "age": null,
  "role": "admin",
  "is_active": true,
  "created_at": "2024-..."
}
```

### Passo 3: Testar Autorização (Admin Only)

1. **Criar nova requisição GET**
2. **URL:** `http://localhost:8000/auth/admin-only`
3. **Headers:**
   - `Authorization: Bearer SEU_TOKEN_ADMIN`
4. **Enviar requisição**

**Resposta esperada (com token admin):**

```json
{
  "message": "Esta é uma rota exclusiva para administradores!",
  "user": "admin",
  "role": "admin"
}
```

### Passo 4: Criar Usuário Comum

1. **POST** `http://localhost:8000/auth/register`
2. **Body:**

```json
{
  "username": "user1",
  "email": "user1@example.com",
  "full_name": "Usuário Teste",
  "password": "user123",
  "role": "user"
}
```

### Passo 5: Testar com Usuário Comum

1. **Fazer login com usuário comum**
2. **Tentar acessar rota admin** (deve retornar erro 403)
3. **Acessar rota de usuário** (deve funcionar)

## 🔧 Configuração de Environment no Postman

Para facilitar os testes, crie um Environment no Postman:

1. **Criar Environment:** `Dover API`
2. **Variáveis:**

   - `base_url`: `http://localhost:8000`
   - `admin_token`: (será preenchido após login)
   - `user_token`: (será preenchido após login)

3. **Usar nas requisições:**
   - URL: `{{base_url}}/auth/login`
   - Authorization: `Bearer {{admin_token}}`

## 📊 Casos de Teste

### ✅ Casos de Sucesso

1. **Login admin:** `admin` / `admin123`
2. **Login usuário:** Criar usuário primeiro
3. **Acesso a rotas protegidas** com token válido
4. **Diferentes níveis de autorização**

### ❌ Casos de Erro

1. **Login com credenciais inválidas** → 401 Unauthorized
2. **Acesso sem token** → 401 Unauthorized
3. **Token inválido/expirado** → 401 Unauthorized
4. **Usuário comum tentando acesso admin** → 403 Forbidden
5. **Registro com dados duplicados** → 400 Bad Request

## 🔍 Validações Implementadas

- ✅ **Token JWT** com expiração (30 minutos)
- ✅ **Criptografia de senhas** com bcrypt
- ✅ **Validação de roles** (admin/user)
- ✅ **Verificação de usuário ativo**
- ✅ **Proteção contra duplicação** (username/email)
- ✅ **Middleware de autenticação**
- ✅ **Headers de segurança**

## 🎯 Resultados dos Testes

Após seguir este guia, você deve conseguir:

1. ✅ **Fazer login** com admin e usuário comum
2. ✅ **Acessar rotas protegidas** com token válido
3. ✅ **Verificar autorização** por role
4. ✅ **Registrar novos usuários**
5. ✅ **Gerenciar usuários** (admin)

## 🚨 Credenciais Padrão

- **Admin:** username: `admin` | password: `admin123`
- **Roles:** `admin`, `user`
- **Token expira em:** 30 minutos

## 📝 Notas Importantes

- O sistema cria automaticamente um usuário admin na inicialização
- **Integração com tabela `users` existente:** O sistema usa a tabela de usuários já existente no MongoDB
- **Migração automática:** Usuários existentes recebem campos de autenticação automaticamente
- **Senha padrão:** Usuários migrados recebem senha temporária "123456" (devem alterar)
- Tokens JWT têm expiração configurável
- Senhas são criptografadas com bcrypt
- Sistema suporta login por username, email ou name
- Cache não foi implementado pois não era necessário para este caso de uso

## 🔄 Migração de Usuários Existentes

Quando o servidor iniciar, ele automaticamente:

1. **Verifica usuários existentes** na tabela `users`
2. **Adiciona campos de autenticação** para usuários que não possuem:
   - `username`: Derivado do email (parte antes do @)
   - `hashed_password`: Senha padrão "123456" (temporária)
   - `role`: "user" (padrão)
   - `is_active`: true
3. **Preserva dados existentes** (name, email, age, etc.)
4. **Cria usuário admin** se não existir

### ⚠️ Importante para Usuários Migrados

- Usuários existentes podem fazer login com **email + senha "123456"**
- **Recomenda-se alterar a senha** após o primeiro login
- Username será o email sem o domínio (ex: user@email.com → username: "user")

---

**Sistema implementado com sucesso! ✅**
