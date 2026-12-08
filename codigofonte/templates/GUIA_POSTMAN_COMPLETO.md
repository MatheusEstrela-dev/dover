# 📋 Guia Completo - Coleção Postman Dover API

## 🎯 Visão Geral

Este guia fornece instruções detalhadas para usar a coleção Postman completa da Dover API, incluindo testes de autenticação, GraphQL, Streamlit e funcionalidades de segurança.

## 📁 Arquivos da Coleção

### Coleções Disponíveis

1. **`postman.json`** - Coleção original focada em autenticação
2. **`postman_completo.json`** - Coleção completa com todas as funcionalidades

### Qual Usar?

- **Para testes básicos**: Use `postman.json`
- **Para testes completos**: Use `postman_completo.json` (recomendado)

## 🚀 Configuração Inicial

### 1. Importar a Coleção

```bash
# Opção 1: Interface do Postman
1. Abra o Postman
2. Clique em "Import"
3. Selecione o arquivo "postman_completo.json"
4. Clique em "Import"

# Opção 2: Via URL (se hospedado)
1. Clique em "Import" > "Link"
2. Cole a URL do arquivo JSON
3. Clique em "Continue" > "Import"
```

### 2. Configurar Variáveis de Ambiente

#### Variáveis Globais (Automáticas)

- `baseUrl`: http://localhost:8000
- `accessToken`: Preenchido automaticamente no login
- `adminToken`: Preenchido automaticamente no login admin
- `testUserId`: ID do usuário criado nos testes

#### Variáveis Dinâmicas (Geradas Automaticamente)

- `testUsername`: Username único para testes
- `testEmail`: Email único para testes
- `testName`: Nome único para testes

### 3. Verificar API Ativa

Antes de executar os testes, certifique-se que a API está rodando:

```bash
# Verificar se a API está ativa
curl http://localhost:8000/health

# Ou iniciar a API
just fastapi
# ou
cd codigofonte/backend && uv run uvicorn app.main:app --reload
```

## 📂 Estrutura da Coleção

### 🏠 Endpoints Básicos

- **Health Check**: Verifica se a API está funcionando
- **Landing Page**: Testa a página inicial
- **API Documentation**: Verifica documentação OpenAPI

### 🔐 Autenticação

- **Registrar Usuário**: Cria novo usuário com dados únicos
- **Login com Username**: Autentica e obtém token
- **Login Admin (OAuth2)**: Login administrativo
- **Meus Dados**: Obtém informações do usuário logado
- **Logout**: Encerra sessão

### 👥 Gestão de Usuários (Admin)

- **Listar Usuários**: Lista todos os usuários (admin only)
- **Alterar Status**: Ativa/desativa usuário
- **Alterar Role**: Muda permissões do usuário

### 🔒 Rotas Protegidas

- **Área do Usuário**: Acesso para usuários autenticados
- **Área Admin**: Acesso exclusivo para admins
- **Rota Protegida Genérica**: Teste de proteção geral

### 🎛️ Controle do Streamlit

- **Status do Streamlit**: Verifica se o dashboard está rodando
- **Informações do Dashboard**: Dados públicos do dashboard
- **Iniciar Streamlit**: Inicia o dashboard (admin only)
- **Parar Streamlit**: Para o dashboard (admin only)

### 🔍 GraphQL

- **GraphQL Playground**: Interface gráfica do GraphQL
- **Listar Usuários (GraphQL)**: Query GraphQL para usuários
- **Criar Usuário (GraphQL)**: Mutation GraphQL para criar usuário
- **Listar Pedidos (GraphQL)**: Query GraphQL para pedidos

### 🛡️ Testes de Segurança

- **Acesso Negado - Sem Token**: Testa proteção sem autenticação
- **Acesso Negado - Token Inválido**: Testa validação de token
- **Acesso Admin Negado**: Testa proteção de nível admin
- **Registro com Email Duplicado**: Testa validação de duplicatas
- **Login com Credenciais Inválidas**: Testa autenticação

### ⚡ Testes de Performance

- **Performance - Health Check**: Mede tempo de resposta básico
- **Performance - Login**: Mede tempo de autenticação
- **Performance - GraphQL Query**: Mede tempo de consultas GraphQL

## 🔧 Execução dos Testes

### Execução Individual

1. **Selecione um request**
2. **Clique em "Send"**
3. **Verifique os resultados na aba "Test Results"**

### Execução em Lote (Collection Runner)

```bash
# Via Interface do Postman
1. Clique com botão direito na coleção
2. Selecione "Run collection"
3. Configure as opções:
   - Iterations: 1
   - Delay: 0ms
   - Data file: (opcional)
4. Clique em "Run Dover API - Coleção Completa"

# Aguarde a execução completa
# Verifique os resultados no painel de resultados
```

### Execução via Newman (CLI)

```bash
# Instalar Newman
npm install -g newman

# Executar coleção completa
newman run postman_completo.json

# Executar com relatório HTML
newman run postman_completo.json -r html --reporter-html-export results.html

# Executar com variáveis de ambiente
newman run postman_completo.json -e environment.json

# Executar com dados de teste
newman run postman_completo.json -d test-data.csv
```

## 📊 Interpretação dos Resultados

### Status de Sucesso

#### ✅ Testes Passando

```json
{
  "status": "PASS",
  "message": "Status code is 200"
}
```

#### ❌ Testes Falhando

```json
{
  "status": "FAIL",
  "message": "Status code is 200",
  "error": "expected 401 to equal 200"
}
```

### Códigos de Status Esperados

| Endpoint                  | Método | Status | Descrição           |
| ------------------------- | ------ | ------ | ------------------- |
| `/health`                 | GET    | 200    | API funcionando     |
| `/auth/register`          | POST   | 201    | Usuário criado      |
| `/auth/login`             | POST   | 200    | Login bem-sucedido  |
| `/auth/me`                | GET    | 200    | Dados do usuário    |
| `/auth/me` (sem token)    | GET    | 401    | Não autenticado     |
| `/auth/admin-only` (user) | GET    | 403    | Sem permissão       |
| `/auth/users`             | GET    | 200    | Lista de usuários   |
| `/streamlit/status`       | GET    | 200    | Status do Streamlit |
| `/graphql`                | POST   | 200    | Query GraphQL       |

### Métricas de Performance

#### Tempos Aceitáveis

- **Health Check**: < 100ms
- **Login**: < 1000ms
- **GraphQL Query**: < 2000ms
- **API Documentation**: < 500ms

#### Alertas de Performance

- **Tempo > 2s**: Investigar possível problema
- **Tempo > 5s**: Problema crítico de performance

## 🛠️ Customização e Extensão

### Adicionando Novos Testes

```javascript
// Exemplo de teste customizado
pm.test("Custom validation", function () {
  const responseJson = pm.response.json();
  pm.expect(responseJson).to.have.property("custom_field");
  pm.expect(responseJson.custom_field).to.eql("expected_value");
});
```

### Configurando Variáveis Personalizadas

```javascript
// No script Pre-request
pm.globals.set("customVariable", "customValue");

// No script Test
const customValue = pm.globals.get("customVariable");
console.log("Custom value:", customValue);
```

### Criando Dados de Teste Dinâmicos

```javascript
// Gerar dados únicos
const timestamp = Date.now();
const randomId = Math.floor(Math.random() * 1000);

pm.globals.set("uniqueEmail", `test_${timestamp}_${randomId}@dover.com`);
pm.globals.set("uniqueUsername", `user_${timestamp}_${randomId}`);
```

## 🔍 Troubleshooting

### Problemas Comuns

#### 1. Erro de Conexão

```
Error: connect ECONNREFUSED 127.0.0.1:8000
```

**Solução**: Verificar se a API está rodando na porta 8000

#### 2. Token Expirado

```json
{
  "detail": "Token has expired"
}
```

**Solução**: Executar novamente o login para obter novo token

#### 3. Permissão Negada

```json
{
  "detail": "Acesso negado. Role necessário: ADMIN"
}
```

**Solução**: Usar token de admin ou verificar permissões

#### 4. Dados Duplicados

```json
{
  "detail": "Email já existe"
}
```

**Solução**: Os scripts geram dados únicos automaticamente

### Debug e Logs

#### Habilitar Logs Detalhados

```javascript
// No script Test
console.log("Request URL:", pm.request.url);
console.log("Request Method:", pm.request.method);
console.log("Response Status:", pm.response.code);
console.log("Response Body:", pm.response.text());
console.log("Response Time:", pm.response.responseTime + "ms");
```

#### Verificar Variáveis

```javascript
// Listar todas as variáveis globais
console.log("Global Variables:");
pm.globals.toObject();

// Verificar variável específica
console.log("Access Token:", pm.globals.get("accessToken"));
```

## 📈 Relatórios e Monitoramento

### Relatórios Newman

```bash
# Relatório básico
newman run postman_completo.json

# Relatório HTML detalhado
newman run postman_completo.json \
  -r html \
  --reporter-html-export dover-api-report.html

# Relatório JSON para análise
newman run postman_completo.json \
  -r json \
  --reporter-json-export dover-api-results.json

# Relatório JUnit para CI/CD
newman run postman_completo.json \
  -r junit \
  --reporter-junit-export dover-api-junit.xml
```

### Integração com CI/CD

#### GitHub Actions

```yaml
name: API Tests
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install Newman
        run: npm install -g newman
      - name: Run API Tests
        run: newman run postman_completo.json
```

#### Jenkins

```groovy
pipeline {
    agent any
    stages {
        stage('API Tests') {
            steps {
                sh 'newman run postman_completo.json --reporters cli,junit --reporter-junit-export results.xml'
                junit 'results.xml'
            }
        }
    }
}
```

## 📋 Checklist de Validação

### Antes da Execução

- [ ] API Dover está rodando (porta 8000)
- [ ] MongoDB está ativo
- [ ] Postman está atualizado
- [ ] Coleção foi importada corretamente
- [ ] Variáveis de ambiente estão configuradas

### Durante a Execução

- [ ] Todos os testes básicos passaram
- [ ] Tokens foram gerados corretamente
- [ ] Dados únicos foram criados
- [ ] Performance está dentro do esperado
- [ ] Testes de segurança funcionaram

### Após a Execução

- [ ] Relatório foi gerado
- [ ] Falhas foram identificadas e documentadas
- [ ] Métricas de performance foram coletadas
- [ ] Logs foram revisados
- [ ] Próximos passos foram definidos

## 🔄 Manutenção da Coleção

### Atualizações Regulares

1. **Revisar endpoints**: Verificar se novos endpoints foram adicionados
2. **Atualizar testes**: Incluir validações para novas funcionalidades
3. **Verificar performance**: Ajustar limites de tempo conforme necessário
4. **Documentar mudanças**: Manter este guia atualizado

### Versionamento

- **v1.0**: Coleção básica de autenticação
- **v2.0**: Coleção completa com GraphQL e Streamlit
- **v2.1**: Testes de performance e segurança aprimorados

## 📞 Suporte e Contato

### Em caso de problemas:

1. **Verificar este guia** para soluções comuns
2. **Consultar logs** do Postman e da API
3. **Testar manualmente** os endpoints problemáticos
4. **Reportar issues** com detalhes completos

### Informações para Suporte:

- Versão do Postman
- Sistema operacional
- Logs de erro completos
- Passos para reproduzir o problema
- Comportamento esperado vs. atual

---

**📧 Dúvidas?** Consulte a documentação da API ou abra uma issue no repositório.

**🔄 Última atualização:** Dezembro 2024

**📖 Versão do Guia:** 2.0
