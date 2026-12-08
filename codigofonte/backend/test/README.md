# Testes Unitários - Sistema de Autenticação Dover

Este diretório contém os testes unitários para validar o sistema de autenticação do backend Dover.

## 📁 Estrutura dos Testes

```
test/
├── __init__.py              # Inicialização do pacote de testes
├── conftest.py              # Configurações e fixtures do pytest
├── test_auth_functions.py   # Testes para funções de autenticação
├── test_auth_routes.py      # Testes para rotas de autenticação
├── test_auth_middleware.py  # Testes para middleware de autorização
└── README.md               # Esta documentação
```

## 🧪 Tipos de Teste

### 1. Testes de Funções (`test_auth_functions.py`)

- **Gerenciamento de Senhas**: `verify_password`, `get_password_hash`
- **Tokens JWT**: `create_access_token`, validação de expiração
- **Autenticação**: `authenticate_user` com diferentes cenários
- **Autorização**: `get_current_user`, `require_admin`, `require_role`
- **Utilitários**: `create_admin_user`, `migrate_existing_users`

### 2. Testes de Rotas (`test_auth_routes.py`)

- **Registro**: `/auth/register` com validações
- **Login**: `/auth/login` e `/auth/token` (OAuth2)
- **Informações do Usuário**: `/auth/me`
- **Gerenciamento**: listar usuários, alterar status/role
- **Rotas Protegidas**: acesso baseado em roles

### 3. Testes de Middleware (`test_auth_middleware.py`)

- **Cadeia de Autorização**: token → usuário → verificações
- **Controle de Acesso**: baseado em roles
- **Integração FastAPI**: dependências de segurança
- **Casos Extremos**: tokens expirados, usuários inativos
- **Acesso Concorrente**: múltiplas sessões

## 🚀 Executando os Testes

### Comandos Principais

```bash
# Todos os testes
just test

# Apenas testes de autenticação
just test-auth

# Com cobertura de código
just test-coverage

# Relatório HTML de cobertura
just test-coverage-html

# Modo watch (reexecuta automaticamente)
just test-watch
```

### Comandos Específicos

```bash
# Teste específico por padrão
just test-pattern pattern=test_login

# Teste de arquivo específico
just test-file file=test/test_auth_functions.py

# Validar estrutura dos testes
just test-validate

# Limpar cache dos testes
just test-clean
```

### Executando Diretamente com UV

```bash
cd backend

# Instalar dependências de teste
uv sync --extra test

# Executar todos os testes
uv run pytest

# Executar com cobertura
uv run coverage run -m pytest
uv run coverage report

# Executar testes específicos
uv run pytest test/test_auth_functions.py -v
uv run pytest -k "test_login" -v
```

## 📊 Cobertura de Código

Os testes cobrem:

- ✅ **Funções de Hash**: Geração e verificação de senhas
- ✅ **JWT Tokens**: Criação, validação e expiração
- ✅ **Autenticação**: Login com username/email
- ✅ **Autorização**: Verificação de roles e permissões
- ✅ **Rotas de API**: Todos os endpoints de autenticação
- ✅ **Middleware**: Cadeia completa de segurança
- ✅ **Casos de Erro**: Tokens inválidos, usuários inativos
- ✅ **Integração**: Dependências do FastAPI

## 🔧 Configuração

### Fixtures Principais (`conftest.py`)

- `mock_user`: Usuário comum para testes
- `mock_admin`: Usuário administrador
- `mock_inactive_user`: Usuário inativo
- `valid_token`: Token JWT válido
- `expired_token`: Token JWT expirado
- `mock_database`: Mock das operações de banco

### Configuração do Pytest (`pyproject.toml`)

```toml
[tool.pytest.ini_options]
testpaths = ["test"]
addopts = ["-v", "--tb=short", "--asyncio-mode=auto"]
asyncio_mode = "auto"
```

## 📋 Casos de Teste

### Cenários de Sucesso

- Login com credenciais válidas
- Registro de novo usuário
- Acesso a rotas protegidas com token válido
- Operações administrativas com role adequado

### Cenários de Erro

- Login com credenciais inválidas
- Registro com email/username duplicado
- Acesso com token expirado ou inválido
- Tentativa de acesso admin sem permissão
- Usuário inativo tentando acessar sistema

### Casos Extremos

- Tokens mal formados
- Usuários que mudam de status durante requisição
- Acesso concorrente
- Falhas de conexão com banco de dados

## 🛠️ Dependências de Teste

```toml
[project.optional-dependencies]
test = [
  "pytest>=8.0.0",           # Framework de testes
  "pytest-asyncio>=0.23.0",  # Suporte a testes async
  "pytest-mock>=3.12.0",     # Mocking avançado
  "httpx>=0.27.0",           # Cliente HTTP para testes
  "coverage[toml]>=7.4.0"    # Cobertura de código
]
```

## 📈 Métricas de Qualidade

- **Cobertura**: >90% do código de autenticação
- **Testes**: 100+ casos de teste
- **Cenários**: Sucesso, erro e casos extremos
- **Performance**: Testes executam em <30s
- **Manutenibilidade**: Fixtures reutilizáveis e código limpo

## 🔍 Debugging

Para debugar testes específicos:

```bash
# Executar com mais verbosidade
uv run pytest test/test_auth_functions.py::TestPasswordFunctions::test_verify_password_correct -vvv

# Parar no primeiro erro
uv run pytest --maxfail=1

# Executar apenas testes que falharam na última execução
uv run pytest --lf
```

## 📝 Adicionando Novos Testes

1. **Função de Teste**: Prefixo `test_`
2. **Classe de Teste**: Prefixo `Test`
3. **Fixtures**: Use as existentes em `conftest.py`
4. **Async**: Use `@pytest.mark.asyncio` para testes assíncronos
5. **Mocks**: Use `patch` para simular dependências

Exemplo:

```python
@pytest.mark.asyncio
async def test_nova_funcionalidade(mock_user):
    """Testa nova funcionalidade"""
    with patch('app.auth.auth.alguma_funcao') as mock_func:
        mock_func.return_value = "resultado"

        result = await funcao_testada(mock_user)

        assert result == "esperado"
        mock_func.assert_called_once()
```
