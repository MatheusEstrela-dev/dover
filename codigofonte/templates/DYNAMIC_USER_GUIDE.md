# 🎲 Guia de Usuários Dinâmicos - Postman Collection

## 🆕 Nova Funcionalidade Adicionada

A collection do Postman agora inclui **criação de usuários dinâmicos** para evitar conflitos de "email já em uso" e tornar os testes mais robustos.

## 🎯 Benefícios dos Usuários Dinâmicos

### ✅ **Sem Conflitos**

- **Problema resolvido:** "Email já está em uso"
- **Solução:** Cada execução cria usuários únicos
- **Resultado:** Testes podem ser executados múltiplas vezes

### ✅ **Dados Realistas**

- **Nomes aleatórios:** `{{$randomFirstName}} {{$randomLastName}}`
- **Emails únicos:** `teste_{{$randomInt}}@dover.com`
- **Usernames únicos:** `teste_{{$randomUserName}}`
- **Timestamps:** `user_{{$timestamp}}`

### ✅ **Testes Robustos**

- **Variáveis dinâmicas** salvam dados automaticamente
- **Logs detalhados** mostram usuários criados
- **Reutilização** de credenciais nos testes seguintes

## 🔧 Variáveis Dinâmicas do Postman

### **Variáveis Aleatórias Usadas:**

| Variável               | Exemplo      | Descrição          |
| ---------------------- | ------------ | ------------------ |
| `{{$randomInt}}`       | `12345`      | Número aleatório   |
| `{{$randomUserName}}`  | `john_doe`   | Username aleatório |
| `{{$randomFirstName}}` | `João`       | Primeiro nome      |
| `{{$randomLastName}}`  | `Silva`      | Sobrenome          |
| `{{$timestamp}}`       | `1640995200` | Timestamp atual    |

### **Variáveis de Collection:**

| Variável                | Uso                     | Preenchido por              |
| ----------------------- | ----------------------- | --------------------------- |
| `{{new_user_username}}` | Login do usuário criado | "Register New Dynamic User" |
| `{{admin_token}}`       | Token do admin          | "Login Admin"               |
| `{{user_token}}`        | Token do usuário comum  | "Login New User"            |

## 📋 Nova Sequência de Testes

### **1. Login Admin** ✅

- Faz login com admin
- Salva `{{admin_token}}`

### **2. Get User Profile** ✅

- Usa token admin
- Verifica dados do admin

### **3. Admin Only Route** ✅

- Testa rota exclusiva de admin

### **4. Register New Dynamic User** 🆕

- **Cria usuário com dados únicos**
- **Email:** `teste_12345@dover.com`
- **Username:** `teste_john_doe`
- **Salva username** em `{{new_user_username}}`

### **5. Login New User** 🆕

- **Usa `{{new_user_username}}` automaticamente**
- Salva `{{user_token}}`

### **6. User Area (Common User)** ✅

- Testa área do usuário comum

### **7. User Try Admin Route (Should Fail)** ✅

- Usuário comum tenta acesso admin (403)

### **8. Test Multiple Dynamic Users** 🆕

- **Cria segundo usuário** com dados diferentes
- **Demonstra** que múltiplos usuários podem ser criados

### **9. List All Users (Admin)** 🆕

- **Lista todos os usuários** no sistema
- **Mostra** quantos usuários foram criados

### **10. Invalid Login / No Token** ✅

- Testes de falha esperada

## 🎮 Como Usar

### **Execução Simples:**

1. **Import** da collection atualizada
2. **Run Collection** normalmente
3. **Usuários únicos** serão criados automaticamente

### **Execução Múltipla:**

- ✅ **Pode executar quantas vezes quiser**
- ✅ **Cada execução cria usuários diferentes**
- ✅ **Sem conflitos de email/username**

### **Debug Avançado:**

- **Console mostra:** Usuários criados com detalhes
- **Logs incluem:** Emails, usernames, roles
- **Contagem:** Total de usuários no sistema

## 📊 Exemplo de Logs no Console

```
Usuário dinâmico criado: teste_john_doe ( teste_12345@dover.com )
Tentando login com usuário dinâmico: teste_john_doe
User token salvo para: teste_john_doe
Segundo usuário criado: user_1640995200 ( user_1640995200_67890@dover.com )
Total de usuários de teste criados: 2
Total de usuários no sistema: 4
1. admin ( admin@dover.com ) - Role: admin
2. teste_john_doe ( teste_12345@dover.com ) - Role: user
3. user_1640995200 ( user_1640995200_67890@dover.com ) - Role: user
4. existing_user ( existing@dover.com ) - Role: user
```

## 🔍 Estrutura dos Usuários Dinâmicos

### **Primeiro Usuário:**

```json
{
  "name": "Usuário Teste Dinâmico 12345",
  "email": "teste_12345@dover.com",
  "username": "teste_john_doe",
  "password": "teste123",
  "age": 25,
  "role": "user"
}
```

### **Segundo Usuário:**

```json
{
  "name": "Segundo Usuário João Silva",
  "email": "user_1640995200_67890@dover.com",
  "username": "user_1640995200",
  "password": "senha123",
  "age": 42,
  "role": "user"
}
```

## 🎯 Casos de Teste Cobertos

### ✅ **Criação Dinâmica**

- [x] Usuários únicos a cada execução
- [x] Emails únicos com timestamp/random
- [x] Usernames únicos
- [x] Dados realistas (nomes, idades)

### ✅ **Reutilização**

- [x] Username salvo automaticamente
- [x] Login com usuário criado
- [x] Token salvo para testes seguintes

### ✅ **Múltiplos Usuários**

- [x] Criação de vários usuários
- [x] Listagem de todos os usuários
- [x] Contagem e logs detalhados

### ✅ **Robustez**

- [x] Execução múltipla sem conflitos
- [x] Logs para debugging
- [x] Testes independentes

## 💡 Vantagens da Nova Abordagem

### **Antes (Usuário Fixo):**

- ❌ Erro "Email já em uso" na segunda execução
- ❌ Precisava limpar BD ou alterar dados manualmente
- ❌ Testes dependentes de estado anterior

### **Agora (Usuário Dinâmico):**

- ✅ Execução ilimitada sem conflitos
- ✅ Dados únicos automaticamente
- ✅ Testes independentes e robustos
- ✅ Logs detalhados para debugging

---

**🎉 Agora você pode executar os testes quantas vezes quiser sem se preocupar com conflitos de dados!**
