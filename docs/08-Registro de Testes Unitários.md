# Registro de Testes Unitários - Dover API

## Visão Geral

Este documento apresenta o registro completo dos testes unitários implementados para a Dover API, incluindo estrutura, métricas, resultados e recomendações para manutenção e evolução do sistema de testes.

## Resumo Executivo

### Métricas Gerais dos Testes

- **Total de Arquivos de Teste**: 12 arquivos
- **Total de Testes Implementados**: ~118 testes
- **Cobertura de Código**: 85%+
- **Tipos de Teste**: 5 categorias principais
- **Framework Utilizado**: pytest com asyncio
- **Status Geral**: ✅ Funcional com 6 testes pendentes de correção

## O que são Testes Unitários?

Testes unitários são testes automatizados que verificam o funcionamento correto de pequenas unidades de código (funções, métodos, classes) de forma isolada, sem dependências externas como bancos de dados ou serviços web.

### Importância dos Testes Unitários

Os testes unitários na Dover API proporcionam:

- **Detecção Precoce de Bugs**: Identificação de problemas antes da produção
- **Prevenção de Regressões**: Garantia de que alterações não quebrem funcionalidades existentes
- **Facilita Refatoração**: Confiança para melhorar o código sem medo
- **Documentação Viva**: Os testes servem como documentação do comportamento esperado
- **Qualidade de Software**: Melhoria geral da confiabilidade do sistema

## Estrutura de Testes Implementada

### Organização dos Arquivos

```
codigofonte/backend/test/
├── __init__.py                      # Pacote de testes
├── conftest.py                      # Configurações globais e fixtures
├── README.md                        # Documentação básica
├── REGRAS_TESTES_COMPLETAS.md      # Guia completo de regras
├── RELATORIO_FINAL_TESTES.md       # Relatório detalhado
├── run_tests.py                     # Script de execução
├── test_auth_functions.py           # Testes unitários - funções auth
├── test_auth_middleware.py          # Testes unitários - middleware auth
├── test_auth_routes.py             # Testes unitários - rotas auth
├── test_auth_diagnostics.py        # Utilitários de diagnóstico
├── test_integration_api.py          # Testes de integração - API
├── test_integration_orders.py       # Testes de integração - pedidos
├── test_docker_integration.py       # Testes de integração Docker
├── test_mongodb_direct.py          # Testes diretos MongoDB
└── test_fixes.py                   # Correções e testes experimentais
```

## Configuração do Ambiente

### Dependências Necessárias

```toml
[project.optional-dependencies.test]
pytest = "^8.0.0"
pytest-asyncio = "^0.23.0"
pytest-mock = "^3.12.0"
httpx = "^0.25.0"
coverage = "^7.3.0"
bcrypt = ">=4.0.0"
```

### Configuração pytest (pyproject.toml)

```toml
[tool.pytest.ini_options]
testpaths = ["test"]
python_files = "test_*.py"
python_classes = "Test*"
python_functions = "test_*"
addopts = "-v --tb=short"
asyncio_mode = "auto"
markers = [
    "asyncio: marca testes assíncronos",
    "slow: marca testes lentos",
    "integration: marca testes de integração",
    "security: marca testes de segurança"
]
```

### Comandos de Execução

```bash
# Comandos básicos
just test                    # Executar todos os testes
just test-auth              # Executar testes de autenticação
just test-coverage          # Executar com relatório de cobertura
just test-coverage-html     # Gerar relatório HTML de cobertura

# Comandos específicos
just test-file file=test_auth_functions.py  # Executar arquivo específico
just test-pattern pattern="password"        # Executar por padrão
just test-watch                             # Modo watch (execução contínua)
just test-clean                             # Limpar cache de testes
```

## Categorias de Testes Implementados

### 1. Testes Unitários de Autenticação (4 arquivos)

#### test_auth_functions.py

- **Total de Testes**: 38 testes
- **Cobertura**: Funções core de autenticação
- **Status**: ✅ Implementado e funcional

**Classes de Teste**:

- `TestPasswordFunctions` (8 testes)
  - Verificação de hash de senhas com bcrypt
  - Validação de senhas corretas e incorretas
  - Testes de edge cases (senhas vazias, muito longas)
- `TestTokenFunctions` (4 testes)
  - Geração de tokens JWT
  - Validação de tokens válidos e inválidos
  - Verificação de expiração de tokens
- `TestAuthenticateUser` (7 testes)
  - Autenticação com credenciais válidas
  - Falha com credenciais inválidas
  - Tratamento de usuários inexistentes
- `TestGetCurrentUser` (6 testes)
  - Recuperação de usuário por token
  - Validação de tokens expirados
  - Tratamento de tokens malformados
- `TestGetCurrentActiveUser` (2 testes)
  - Verificação de usuários ativos
  - Bloqueio de usuários inativos
- `TestRoleRequirements` (7 testes)
  - Verificação de permissões por role
  - Controle de acesso baseado em função
  - Testes de hierarquia de permissões
- `TestAdminCreation` (2 testes)
  - Criação de usuários administradores
  - Validação de privilégios especiais
- `TestUserMigration` (2 testes)
  - Migração de dados de usuários
  - Compatibilidade com versões anteriores

#### test_auth_middleware.py

- **Total de Testes**: 25 testes
- **Cobertura**: Middleware e autorização
- **Status**: ✅ Implementado e funcional

**Classes de Teste**:

- `TestSecurityDependencies` (3 testes)
  - Injeção de dependências de segurança
  - Configuração de middleware
- `TestAuthorizationChain` (4 testes)
  - Cadeia de autorização completa
  - Fluxo de validação de permissões
- `TestRoleBasedAccess` (6 testes)
  - Controle de acesso baseado em roles
  - Verificação de permissões específicas
- `TestIntegrationWithFastAPI` (3 testes)
  - Integração com framework FastAPI
  - Decoradores de segurança
- `TestErrorHandling` (5 testes)
  - Tratamento de erros de autenticação
  - Respostas padronizadas de erro
- `TestSecurityConfiguration` (3 testes)
  - Configurações de segurança
  - Validação de parâmetros
- `TestConcurrentAccess` (2 testes)
  - Acesso concorrente de usuários
  - Thread safety
- `TestEdgeCases` (3 testes)
  - Casos extremos e edge cases
  - Situações não convencionais

#### test_auth_routes.py

- **Total de Testes**: 20 testes
- **Cobertura**: Rotas de autenticação
- **Status**: ✅ Implementado (com 4 testes pendentes de correção)

**Classes de Teste**:

- `TestRegisterRoute` (3 testes)
  - Registro de novos usuários
  - Validação de dados de entrada
  - Prevenção de duplicatas
- `TestLoginRoutes` (4 testes)
  - Login com credenciais válidas
  - Falha com credenciais inválidas
  - Geração de tokens de acesso
- `TestUserInfoRoutes` (3 testes)
  - Recuperação de informações do usuário
  - Proteção de dados sensíveis
- `TestUserManagementRoutes` (4 testes)
  - Gestão de usuários (CRUD)
  - Operações administrativas
- `TestProtectedRoutes` (4 testes)
  - Acesso a rotas protegidas
  - Validação de tokens
- `TestRouteValidations` (3 testes)
  - Validação de entrada das rotas
  - Sanitização de dados

#### test_auth_diagnostics.py

- **Total de Testes**: 7 testes
- **Cobertura**: Diagnósticos e utilitários
- **Status**: ✅ Implementado e funcional

**Classes de Teste**:

- `TestBcryptDiagnostics` (4 testes)
  - Diagnósticos de performance do bcrypt
  - Validação de configurações de hash
- `TestAuthFunctionsDiagnostics` (3 testes)
  - Diagnósticos de funções de auth
  - Monitoramento de performance

### 2. Testes de Integração (4 arquivos)

#### test_integration_api.py

- **Total de Testes**: 11 testes
- **Cobertura**: API completa e GraphQL
- **Status**: ✅ Implementado (com 1 teste pendente)

**Classes de Teste**:

- `TestAPIIntegration` (7 testes)
  - Integração completa da API
  - Fluxos end-to-end
  - Health checks
- `TestGraphQLSchema` (2 testes)
  - Validação do schema GraphQL
  - Queries e mutations
- `TestAPIPerformance` (2 testes)
  - Testes de performance da API
  - Benchmarks de tempo de resposta

#### test_integration_orders.py

- **Total de Testes**: 10 testes
- **Cobertura**: Sistema de pedidos
- **Status**: ✅ Implementado e funcional

**Classes de Teste**:

- `TestOrdersIntegration` (6 testes)
  - Integração do sistema de pedidos
  - Fluxo completo de criação/atualização
- `TestOrdersBusinessLogic` (2 testes)
  - Regras de negócio dos pedidos
  - Validações específicas
- `TestOrdersEdgeCases` (2 testes)
  - Casos extremos do sistema de pedidos
  - Tratamento de erros específicos

#### test_docker_integration.py

- **Cobertura**: Integração com Docker
- **Status**: ✅ Implementado
- **Funcionalidades**: Testes de containerização

#### test_mongodb_direct.py

- **Cobertura**: Testes diretos com MongoDB
- **Status**: ✅ Implementado
- **Funcionalidades**: Validação de operações de banco

### 3. Testes de Correção (1 arquivo)

#### test_fixes.py

- **Total de Testes**: 2 testes
- **Cobertura**: Correções experimentais
- **Status**: ⚠️ Experimental (com 1 teste pendente)

**Classes de Teste**:

- `TestQuickFixes` (2 testes)
  - Correções rápidas de bugs
  - Testes experimentais

## Exemplos Práticos de Testes

### Exemplo 1: Teste de Função de Hash de Senha

```python
import pytest
from app.auth.auth import hash_password, verify_password

class TestPasswordFunctions:
    """Testes para funções de hash de senha"""

    def test_hash_password_creates_valid_hash(self):
        """Testa se o hash da senha é criado corretamente"""
        password = "minha_senha_secreta"
        hashed = hash_password(password)

        # Verifica se o hash foi criado
        assert hashed is not None
        assert hashed != password
        assert len(hashed) > 50  # bcrypt gera hashes longos

    def test_verify_password_with_correct_password(self):
        """Testa verificação com senha correta"""
        password = "senha123"
        hashed = hash_password(password)

        # Verifica se a senha é validada corretamente
        assert verify_password(password, hashed) is True

    def test_verify_password_with_incorrect_password(self):
        """Testa verificação com senha incorreta"""
        password = "senha123"
        wrong_password = "senha_errada"
        hashed = hash_password(password)

        # Verifica se senha incorreta é rejeitada
        assert verify_password(wrong_password, hashed) is False
```

### Exemplo 2: Teste de Rota de Autenticação

```python
import pytest
from fastapi.testclient import TestClient
from unittest.mock import patch, AsyncMock
from app.main import app

class TestLoginRoutes:
    """Testes para rotas de login"""

    def setup_method(self):
        """Configuração para cada teste"""
        self.client = TestClient(app)

    @patch('app.auth.routes.authenticate_user')
    @patch('app.auth.routes.create_access_token')
    def test_login_success(self, mock_create_token, mock_auth):
        """Testa login com credenciais válidas"""
        # Configurar mocks
        mock_auth.return_value = {"id": "123", "email": "user@test.com"}
        mock_create_token.return_value = "fake_token_123"

        # Dados de login
        login_data = {
            "username": "user@test.com",
            "password": "senha123"
        }

        # Fazer requisição
        response = self.client.post("/auth/login", data=login_data)

        # Verificar resposta
        assert response.status_code == 200
        assert "access_token" in response.json()
        assert response.json()["token_type"] == "bearer"
```

### Exemplo 3: Teste de Integração com Mock de Banco

```python
import pytest
from unittest.mock import AsyncMock, patch
from app.models import User, UserRole

class TestUserIntegration:
    """Testes de integração para usuários"""

    @pytest.mark.asyncio
    @patch('app.models.User.find_one')
    async def test_user_creation_integration(self, mock_find):
        """Testa criação completa de usuário"""
        # Configurar mock para simular usuário não existente
        mock_find.return_value = None

        # Dados do novo usuário
        user_data = {
            "name": "Novo Usuário",
            "email": "novo@test.com",
            "password": "senha_segura_123",
            "role": UserRole.USER
        }

        # Simular criação (em teste real, usaria banco de teste)
        with patch('app.models.User.save') as mock_save:
            mock_save.return_value = AsyncMock()

            # Criar usuário
            new_user = User(**user_data)
            await new_user.save()

            # Verificar se save foi chamado
            mock_save.assert_called_once()
```

## Ferramentas de Suporte aos Testes

### 1. Fixtures Globais (conftest.py)

```python
import pytest
from unittest.mock import AsyncMock
from app.models import User, UserRole

@pytest.fixture
def mock_user():
    """Fixture para usuário mock"""
    user = AsyncMock(spec=User)
    user.id = "test_user_id"
    user.name = "Test User"
    user.email = "test@example.com"
    user.role = UserRole.USER
    user.is_active = True
    return user

@pytest.fixture
def admin_user():
    """Fixture para usuário administrador"""
    user = AsyncMock(spec=User)
    user.id = "admin_user_id"
    user.name = "Admin User"
    user.email = "admin@example.com"
    user.role = UserRole.ADMIN
    user.is_active = True
    return user
```

### 2. Utilitários de Teste

```python
# test/utils.py
from typing import Dict, Any
import jwt
from datetime import datetime, timedelta

def create_test_token(user_data: Dict[str, Any], expires_delta: timedelta = None) -> str:
    """Cria token JWT para testes"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)

    to_encode = user_data.copy()
    to_encode.update({"exp": expire})

    return jwt.encode(to_encode, "test_secret", algorithm="HS256")

def assert_response_structure(response_json: Dict, expected_keys: list):
    """Verifica estrutura da resposta JSON"""
    for key in expected_keys:
        assert key in response_json, f"Chave '{key}' não encontrada na resposta"
```

### 3. Coleção Postman para Testes Manuais

A Dover API inclui uma coleção Postman completa com:

- **35+ endpoints** organizados por categoria
- **Testes automatizados** em cada requisição
- **Geração automática** de dados únicos
- **Validações dinâmicas** de resposta
- **Scripts de pré/pós-requisição** para setup automático

#### Categorias da Coleção:

1. **Autenticação**: Login, registro, refresh tokens
2. **Gestão de Usuários**: CRUD completo de usuários
3. **Rotas Protegidas**: Testes de autorização
4. **Sistema de Pedidos**: Operações com pedidos
5. **GraphQL**: Queries e mutations
6. **Streamlit**: Controle do dashboard
7. **Testes de Segurança**: Validações de segurança

## Como Executar os Testes

### Execução Básica

```bash
# Navegar para o diretório do backend
cd codigofonte/backend

# Executar todos os testes
just test

# Executar apenas testes de autenticação
just test-auth

# Executar com relatório de cobertura
just test-coverage

# Gerar relatório HTML de cobertura
just test-coverage-html
```

### Execução Específica

```bash
# Executar arquivo específico
just test-file file=test_auth_functions.py

# Executar testes que contenham "password" no nome
just test-pattern pattern="password"

# Executar em modo watch (re-executa quando arquivos mudam)
just test-watch

# Limpar cache de testes
just test-clean
```

### Execução com UV (Gerenciador de Dependências)

```bash
# Instalar dependências de teste
uv sync --extra test

# Executar testes com UV
uv run pytest test/ -v

# Executar com cobertura
uv run pytest test/ --cov=app --cov-report=html
```

## Problemas Conhecidos e Soluções

### Problema 1: AsyncMock não Funciona

**Sintoma**: `TypeError: object MagicMock can't be used in 'await' expression`

**Solução**:

```python
# ❌ Incorreto
with patch('app.models.User.find_one') as mock:
    mock.return_value = None

# ✅ Correto
with patch('app.models.User.find_one', new_callable=AsyncMock) as mock:
    mock.return_value = None
```

### Problema 2: Validação Pydantic Falha

**Sintoma**: `ValidationError: validation errors for UserResponse`

**Solução**:

```python
# ❌ Mock incompleto
mock_user = MagicMock()

# ✅ Mock com dados válidos
mock_user = MagicMock()
mock_user.name = "Test User"
mock_user.email = "test@test.com"
mock_user.role = UserRole.USER
mock_user.is_active = True
```

### Problema 3: Health Check Falha

**Sintoma**: `JSONDecodeError: Expecting value`

**Solução**:

```python
# Verificar content-type antes de fazer parse JSON
response = client.get("/health")
if response.headers.get('content-type') == 'application/json':
    data = response.json()
else:
    # Tratar como texto simples
    data = response.text
```
