# 📬 Guia da Collection Postman - Dover API

Este guia explica como usar a collection do Postman para validar todos os aspectos do sistema de autenticação Dover.

## 🚀 Configuração Inicial

### 1. Importar a Collection

1. Abra o Postman
2. Clique em **Import** (ou Ctrl+O)
3. Selecione o arquivo `codigofonte/templates/postman.json`
4. A collection **"Dover API - Testes Completos de Autenticação"** será importada

### 2. Configurar Variáveis

A collection já vem com variáveis pré-configuradas:

| Variável             | Valor Padrão            | Descrição                 |
| -------------------- | ----------------------- | ------------------------- |
| `base_url`           | `http://localhost:8000` | URL base da API           |
| `admin_token`        | (vazio)                 | Token do administrador    |
| `user_token`         | (vazio)                 | Token do usuário comum    |
| `test_user_id`       | (vazio)                 | ID do usuário teste       |
| `test_user_username` | (vazio)                 | Username do usuário teste |
| `test_user_email`    | (vazio)                 | Email do usuário teste    |

**💡 Dica:** As variáveis são preenchidas automaticamente durante a execução dos testes.

## 📋 Estrutura da Collection

### 🔐 1. Autenticação Básica

- **Login Admin**: Autentica o administrador padrão
- **Login OAuth2**: Testa endpoint OAuth2 (`/auth/token`)
- **Obter Perfil Admin**: Valida endpoint `/auth/me`

### 👥 2. Gerenciamento de Usuários

- **Registrar Usuário**: Cria usuário teste dinâmico
- **Login Usuário**: Autentica usuário comum
- **Listar Usuários**: Lista todos os usuários (admin only)
- **Alterar Status**: Ativa/desativa usuário
- **Alterar Role**: Muda role de usuário

### 🛡️ 3. Rotas Protegidas

- **Rota Protegida Geral**: Testa acesso com autenticação
- **Área do Usuário**: Testa acesso user/admin
- **Rota Admin**: Testa acesso exclusivo admin

### ❌ 4. Testes de Erro

- **Login Inválido**: Credenciais incorretas
- **Registro Duplicado**: Email já existente
- **Acesso Negado**: Usuário tentando acessar rota admin
- **Sem Token**: Acesso sem autorização
- **Token Inválido**: Token mal formado

### 🔄 5. Testes Adicionais

- **Logout**: Teste de logout
- **Múltiplos Usuários**: Criação em massa
- **Validação Estrutural**: Verifica formato das respostas

## 🎯 Executando os Testes

### Execução Individual

1. **Pré-requisito**: Certifique-se que a API está rodando (`just fastapi` ou `just up api`)
2. Clique em qualquer requisição para executá-la individualmente
3. Verifique os **Tests Results** na aba inferior

### Execução em Lote (Runner)

1. Clique com botão direito na collection
2. Selecione **"Run collection"**
3. Configure as opções:
   - **Iterations**: 1 (padrão)
   - **Delay**: 500ms (recomendado)
   - **Data**: Nenhum arquivo necessário
4. Clique em **"Run Dover API..."**

### Execução via Newman (CLI)

```bash
# Instalar Newman globalmente
npm install -g newman

# Executar collection
newman run codigofonte/templates/postman.json \
  --environment-var "base_url=http://localhost:8000" \
  --reporters cli,json \
  --reporter-json-export results.json
```

## 📊 Validações Automáticas

### ✅ Testes de Sucesso

- Status codes corretos (200, 201)
- Presença de campos obrigatórios
- Tipos de dados corretos
- Tokens válidos e bem formados
- Mensagens de resposta apropriadas

### ❌ Testes de Erro

- Status codes de erro corretos (400, 401, 403, 404)
- Mensagens de erro específicas
- Rejeição de dados inválidos
- Controle de acesso funcionando

### ⚡ Testes de Performance

- Tempo de resposta < 2000ms
- Logs detalhados de performance

## 🔍 Recursos de Debug

### Console Logs

Cada teste gera logs detalhados no console:

```
🚀 Executando teste: Login Admin
🔑 Admin token salvo: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
✅ Login Admin: 200 (145ms)
```

### Variáveis Dinâmicas

A collection usa variáveis dinâmicas do Postman:

- `{{$randomFirstName}}` - Nome aleatório
- `{{$randomLastName}}` - Sobrenome aleatório
- `{{$randomInt}}` - Número aleatório
- `{{$timestamp}}` - Timestamp atual
- `{{$randomUserName}}` - Username aleatório

### Scripts de Validação

Cada requisição tem scripts de teste personalizados que:

- Validam estrutura de dados
- Salvam tokens automaticamente
- Verificam tipos e valores
- Geram logs informativos

## 🛠️ Cenários de Teste

### Fluxo Completo de Usuário

1. **Admin faz login** → Salva token admin
2. **Admin lista usuários** → Verifica sistema inicial
3. **Cria usuário teste** → Salva dados do usuário
4. **Usuário faz login** → Salva token usuário
5. **Testa acessos** → Valida permissões
6. **Admin gerencia usuário** → Testa operações admin
7. **Testa erros** → Valida segurança

### Casos de Segurança

- ✅ Senhas são hasheadas (nunca retornadas)
- ✅ Tokens JWT válidos e seguros
- ✅ Controle de acesso por roles
- ✅ Validação de entrada
- ✅ Tratamento de erros apropriado

## 📈 Métricas de Validação

A collection testa:

| Aspecto          | Cobertura                    |
| ---------------- | ---------------------------- |
| **Endpoints**    | 100% das rotas de auth       |
| **Métodos HTTP** | GET, POST, PUT               |
| **Status Codes** | 200, 201, 400, 401, 403, 404 |
| **Autenticação** | JWT Bearer Token             |
| **Autorização**  | Roles (admin, user)          |
| **Validação**    | Entrada e saída de dados     |
| **Segurança**    | Controle de acesso completo  |

## 🚨 Troubleshooting

### API não responde

```
❌ Error: connect ECONNREFUSED 127.0.0.1:8000
```

**Solução**: Verifique se a API está rodando (`just fastapi`)

### Token expirado

```
❌ 401 Unauthorized: Token has expired
```

**Solução**: Execute novamente o login para obter token novo

### Usuário admin não existe

```
❌ 401 Unauthorized: Credenciais inválidas
```

**Solução**: Execute `just fastapi` para criar admin padrão

### Porta diferente

Se a API roda em porta diferente:

1. Vá em **Variables** na collection
2. Altere `base_url` para a porta correta

## 📝 Customização

### Adicionando Novos Testes

1. **Duplicar requisição existente**
2. **Modificar URL e método**
3. **Atualizar body se necessário**
4. **Adicionar validações na aba Tests**:

```javascript
pm.test("Meu teste customizado", function () {
  pm.response.to.have.status(200);
  const data = pm.response.json();
  pm.expect(data).to.have.property("campo_esperado");
});
```

### Modificando Variáveis

Para usar em ambiente de produção:

```javascript
pm.collectionVariables.set("base_url", "https://api.dover.com");
```

## 🎉 Resultados Esperados

Ao executar todos os testes, você deve ver:

- **✅ 50+ testes passando**
- **⚡ Tempo total < 30 segundos**
- **📊 100% de cobertura das rotas de auth**
- **🔒 Todos os aspectos de segurança validados**

A collection garante que o sistema de autenticação Dover está funcionando corretamente em todos os aspectos! 🚀
