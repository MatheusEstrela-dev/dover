# 📋 Regras e Diretrizes Completas para Testes - Dover API

## 🎯 Visão Geral

Este documento define todas as regras, padrões e diretrizes para testes no projeto Dover API. Seguir essas regras garante consistência, qualidade e manutenibilidade do código de teste.

## 📁 Estrutura de Testes

### Organização de Arquivos

```
codigofonte/backend/test/
├── __init__.py                    # Inicialização do pacote de testes
├── conftest.py                   # Configurações e fixtures globais
├── README.md                     # Documentação básica dos testes
├── REGRAS_TESTES_COMPLETAS.md   # Este documento
├── test_auth_functions.py        # Testes unitários para funções de auth
├── test_auth_middleware.py       # Testes unitários para middleware de auth
├── test_auth_routes.py          # Testes unitários para rotas de auth
├── test_integration_api.py       # Testes de integração da API
├── test_integration_orders.py    # Testes de integração para pedidos
└── test_auth_diagnostics.py     # Utilitários de diagnóstico
```

### Convenções de Nomenclatura

#### Arquivos de Teste

- **Padrão**: `test_[categoria]_[tipo].py`
- **Exemplos**:
  - `test_auth_functions.py` - Testes unitários de funções de autenticação
  - `test_auth_routes.py` - Testes unitários de rotas de autenticação
  - `test_integration_api.py` - Testes de integração da API
  - `test_performance_auth.py` - Testes de performance de autenticação

#### Classes de Teste

- **Padrão**: `Test[Funcionalidade][Tipo]`
- **Exemplos**:
  - `TestPasswordFunctions` - Testa funções de senha
  - `TestAuthRoutes` - Testa rotas de autenticação
  - `TestAPIIntegration` - Testa integração da API

#### Métodos de Teste

- **Padrão**: `test_[acao]_[cenario]`
- **Exemplos**:
  - `test_get_password_hash` - Testa geração de hash
  - `test_verify_password_correct` - Testa verificação com senha correta
  - `test_login_invalid_credentials` - Testa login com credenciais inválidas

## 🧪 Tipos de Teste

### 1. Testes Unitários

#### Características

- Testam unidades isoladas de código (funções, métodos, classes)
- Usam mocks para dependências externas
- Executam rapidamente
- Não dependem de recursos externos (banco, rede, etc.)

#### Regras

```python
# ✅ BOM - Teste unitário isolado
@pytest.mark.asyncio
async def test_verify_password_correct():
    """Testa verificação de senha correta"""
    password = "senha123"
    hashed = get_password_hash(password)
    assert verify_password(password, hashed) is True

# ❌ RUIM - Teste com dependência externa
async def test_user_creation_database():
    """NÃO FAZER - depende do banco de dados"""
    user = User(name="Test", email="test@test.com")
    await user.insert()  # Dependência externa!
```

#### Cobertura Obrigatória

- Todas as funções públicas
- Casos de sucesso e falha
- Casos extremos (edge cases)
- Validações de entrada
- Tratamento de erros

### 2. Testes de Integração

#### Características

- Testam interação entre componentes
- Podem usar recursos reais ou simulados
- Testam fluxos completos
- Verificam contratos entre módulos

#### Regras

```python
# ✅ BOM - Teste de integração com FastAPI
@pytest.mark.asyncio
async def test_login_integration():
    """Testa fluxo completo de login"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        response = await ac.post("/auth/login", json={
            "username": "admin",
            "password": "admin123"
        })
        assert response.status_code == 200
        assert "access_token" in response.json()
```

### 3. Testes de Performance

#### Características

- Medem tempo de resposta
- Testam carga e concorrência
- Verificam limites de sistema
- Identificam gargalos

#### Regras

```python
# ✅ BOM - Teste de performance
@pytest.mark.asyncio
async def test_auth_response_time():
    """Testa tempo de resposta da autenticação"""
    start_time = time.time()

    # Operação a ser medida
    result = await authenticate_user("admin", "admin123")

    end_time = time.time()
    response_time = end_time - start_time

    assert response_time < 1.0  # Máximo 1 segundo
    assert result is not None
```

### 4. Testes de Segurança

#### Características

- Verificam vulnerabilidades
- Testam controles de acesso
- Validam sanitização de dados
- Verificam criptografia

#### Regras

```python
# ✅ BOM - Teste de segurança
def test_password_not_stored_plain():
    """Testa que senhas não são armazenadas em texto plano"""
    password = "senha123"
    hashed = get_password_hash(password)

    assert password != hashed
    assert len(hashed) > len(password)
    assert hashed.startswith("$2b$")  # bcrypt prefix
```

## 🔧 Configuração e Fixtures

### Fixtures Globais (conftest.py)

```python
# Fixture para cliente de teste
@pytest.fixture
async def client():
    """Cliente HTTP para testes"""
    async with AsyncClient(app=app, base_url="http://test") as ac:
        yield ac

# Fixture para usuário de teste
@pytest.fixture
def test_user():
    """Usuário para testes"""
    return {
        "name": "Test User",
        "username": "testuser",
        "email": "test@example.com",
        "age": 25
    }
```

### Fixtures por Arquivo

```python
# Fixtures específicas do arquivo
@pytest.fixture
def mock_user():
    """Mock de usuário para testes unitários"""
    user = MagicMock()
    user.id = "test_user_id"
    user.username = "testuser"
    user.role = UserRole.USER
    user.is_active = True
    return user
```

## 🎭 Mocking e Patching

### Regras para Mocks

#### AsyncMock para Funções Assíncronas

```python
# ✅ CORRETO
with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
    mock_find.return_value = None
    result = await function_that_uses_find_one()

# ❌ INCORRETO
with patch('app.auth.auth.User.find_one', return_value=None):
    # Não funciona com async/await
```

#### Patching de Dependências

```python
# ✅ BOM - Mock de dependência específica
@patch('app.auth.routes.get_password_hash')
@patch('app.auth.routes.User.find_one', new_callable=AsyncMock)
async def test_register_user(mock_find, mock_hash):
    mock_find.return_value = None
    mock_hash.return_value = "hashed_password"
    # teste aqui

# ❌ RUIM - Mock muito amplo
@patch('app.auth.routes')  # Muito genérico
```

### Verificação de Mocks

```python
# ✅ Verificações obrigatórias
mock_function.assert_called_once()
mock_function.assert_called_with(expected_args)
assert mock_function.call_count == expected_count
```

## ✅ Assertions e Validações

### Assertions Básicas

```python
# ✅ Assertions claras e específicas
assert result is not None
assert len(users) == 3
assert user.role == UserRole.ADMIN
assert response.status_code == 200
assert "error" not in response.json()
```

### Assertions para Exceções

```python
# ✅ Testando exceções
with pytest.raises(HTTPException) as exc_info:
    await function_that_should_raise()

assert exc_info.value.status_code == 403
assert "Access denied" in str(exc_info.value.detail)
```

### Assertions para Dados Sensíveis

```python
# ✅ Verificando segurança
def test_password_not_in_response():
    user_data = create_user_response(user)

    # Senha não deve aparecer na resposta
    assert "password" not in user_data
    assert "hashed_password" not in user_data
```

## 🏷️ Marcadores (Markers)

### Marcadores Obrigatórios

```python
# Para testes assíncronos
@pytest.mark.asyncio
async def test_async_function():
    pass

# Para testes lentos
@pytest.mark.slow
def test_performance_heavy():
    pass

# Para testes que requerem recursos externos
@pytest.mark.integration
def test_with_database():
    pass

# Para testes de segurança
@pytest.mark.security
def test_access_control():
    pass
```

### Configuração no pyproject.toml

```toml
[tool.pytest.ini_options]
markers = [
    "asyncio: marca testes assíncronos",
    "slow: marca testes lentos",
    "integration: marca testes de integração",
    "security: marca testes de segurança",
    "unit: marca testes unitários"
]
```

## 📊 Cobertura de Código

### Metas de Cobertura

- **Funções críticas**: 100% (autenticação, segurança)
- **Rotas da API**: 95%
- **Lógica de negócio**: 90%
- **Utilitários**: 80%
- **Cobertura geral**: 85%

### Comandos de Cobertura

```bash
# Executar com cobertura
just test-coverage

# Gerar relatório HTML
just test-coverage-html

# Ver relatório no terminal
uv run coverage report
```

### Exclusões de Cobertura

```python
# Código que pode ser excluído da cobertura
def debug_function():  # pragma: no cover
    """Função apenas para debug"""
    print("Debug info")

if TYPE_CHECKING:  # pragma: no cover
    from typing import Optional
```

## 🚀 Execução de Testes

### Comandos Básicos

```bash
# Todos os testes
just test

# Testes específicos de auth
just test-auth

# Teste específico
just test-file file=test/test_auth_functions.py

# Testes com padrão
just test-pattern pattern="password"

# Testes em modo watch
just test-watch
```

### Configurações de Execução

```bash
# Verbose
uv run pytest -v

# Parar no primeiro erro
uv run pytest -x

# Executar em paralelo
uv run pytest -n auto

# Apenas testes marcados
uv run pytest -m "not slow"
```

## 🐛 Debugging e Troubleshooting

### Debugging de Testes

```python
# ✅ Debug com breakpoint
def test_complex_logic():
    result = complex_function()
    breakpoint()  # Para depuração
    assert result == expected
```

### Logs em Testes

```python
# ✅ Logging em testes
import logging
logger = logging.getLogger(__name__)

def test_with_logging():
    logger.info("Iniciando teste")
    result = function_under_test()
    logger.debug(f"Resultado: {result}")
    assert result is not None
```

### Testes de Diagnóstico

```python
# Use test_auth_diagnostics.py para diagnóstico
uv run python test/test_auth_diagnostics.py
```

## 📝 Documentação de Testes

### Docstrings Obrigatórias

```python
def test_user_registration():
    """
    Testa o registro de novo usuário.

    Cenário:
    - Usuário fornece dados válidos
    - Email e username únicos
    - Senha é hasheada corretamente

    Resultado esperado:
    - Usuário criado com sucesso
    - Senha não armazenada em texto plano
    - Retorna dados do usuário sem senha
    """
    # implementação do teste
```

### Comentários em Testes

```python
def test_complex_scenario():
    # Arrange - Preparar dados de teste
    user_data = {"name": "Test", "email": "test@test.com"}

    # Act - Executar ação
    result = register_user(user_data)

    # Assert - Verificar resultado
    assert result is not None
    assert result.email == user_data["email"]
```

## 🔒 Testes de Segurança

### Checklist de Segurança

- [ ] Senhas nunca armazenadas em texto plano
- [ ] Tokens JWT têm expiração
- [ ] Rotas protegidas requerem autenticação
- [ ] Roles são validados corretamente
- [ ] Dados sensíveis não aparecem em logs
- [ ] Headers de segurança estão presentes
- [ ] Input validation funciona corretamente

### Exemplos de Testes de Segurança

```python
def test_jwt_token_expiration():
    """Testa que tokens JWT expiram"""
    expired_token = create_expired_token()

    with pytest.raises(HTTPException) as exc_info:
        decode_token(expired_token)

    assert exc_info.value.status_code == 401

def test_sql_injection_protection():
    """Testa proteção contra SQL injection"""
    malicious_input = "'; DROP TABLE users; --"

    # Deve ser tratado com segurança
    result = search_users(malicious_input)
    assert result == []  # Sem resultados, não erro
```

## 📈 Métricas e Qualidade

### Métricas Obrigatórias

- **Tempo de execução**: < 30 segundos para todos os testes
- **Taxa de sucesso**: 100% em CI/CD
- **Cobertura de código**: > 85%
- **Complexidade**: Testes simples e legíveis

### Qualidade dos Testes

```python
# ✅ Teste de qualidade
def test_password_hashing_quality():
    """Testa qualidade do hash de senha"""
    password = "test123"
    hash1 = get_password_hash(password)
    hash2 = get_password_hash(password)

    # Hashes devem ser diferentes (salt único)
    assert hash1 != hash2

    # Mas ambos devem verificar a mesma senha
    assert verify_password(password, hash1)
    assert verify_password(password, hash2)
```

## 🔄 Integração Contínua

### Pipeline de Testes

1. **Lint**: Verificação de código
2. **Unit Tests**: Testes unitários
3. **Integration Tests**: Testes de integração
4. **Security Tests**: Testes de segurança
5. **Performance Tests**: Testes de performance
6. **Coverage Report**: Relatório de cobertura

### Configuração CI/CD

```yaml
# Exemplo para GitHub Actions
- name: Run Tests
  run: |
    uv sync --extra test
    uv run pytest --cov=app --cov-report=xml
    uv run coverage report --fail-under=85
```

## 🛠️ Ferramentas e Dependências

### Dependências de Teste

```toml
[project.optional-dependencies.test]
pytest = "^8.0.0"
pytest-asyncio = "^0.23.0"
pytest-mock = "^3.12.0"
httpx = "^0.25.0"
coverage = "^7.3.0"
pytest-cov = "^4.1.0"
```

### Ferramentas Recomendadas

- **pytest**: Framework principal
- **pytest-asyncio**: Para testes assíncronos
- **httpx**: Cliente HTTP para testes
- **coverage**: Cobertura de código
- **pytest-mock**: Mocking avançado
- **pytest-xdist**: Execução paralela

## 📚 Recursos e Referências

### Documentação

- [Pytest Documentation](https://docs.pytest.org/)
- [FastAPI Testing](https://fastapi.tiangolo.com/tutorial/testing/)
- [AsyncIO Testing](https://docs.python.org/3/library/unittest.mock.html#unittest.mock.AsyncMock)

### Exemplos

- Veja os arquivos na pasta `test/` para exemplos práticos
- Use `test_auth_diagnostics.py` para diagnóstico
- Consulte `conftest.py` para fixtures

## ❓ FAQ

### P: Como testar funções assíncronas?

R: Use `@pytest.mark.asyncio` e `AsyncMock` para dependências.

### P: Como mockar banco de dados?

R: Use `AsyncMock` para métodos do Beanie/MongoDB.

### P: Como testar rotas protegidas?

R: Crie tokens válidos ou use fixtures de usuários autenticados.

### P: Como debugar testes que falham?

R: Use `breakpoint()`, logs, ou execute com `-v --tb=long`.

### P: Como executar apenas testes rápidos?

R: Use markers: `pytest -m "not slow"`.

---

**📧 Dúvidas?** Consulte a equipe de desenvolvimento ou abra uma issue no repositório.

**🔄 Última atualização:** $(date)

**📖 Versão:** 1.0.0
