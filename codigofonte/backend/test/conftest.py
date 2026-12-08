"""
Configurações e fixtures para testes pytest
"""

import pytest
import asyncio
from unittest.mock import AsyncMock, MagicMock, patch
from datetime import datetime, timedelta
from fastapi.testclient import TestClient
from fastapi.security import HTTPAuthorizationCredentials
from jose import jwt

from app.models import User, UserRole, TokenData
from app.auth.auth import SECRET_KEY, ALGORITHM, get_password_hash


@pytest.fixture(scope="session")
def event_loop():
    """Cria um event loop para toda a sessão de testes"""
    loop = asyncio.get_event_loop_policy().new_event_loop()
    yield loop
    loop.close()


@pytest.fixture
def mock_user_data():
    """Dados de usuário para testes"""
    return {
        "name": "Usuário Teste",
        "email": "teste@exemplo.com",
        "username": "usuario_teste",
        "age": 25,
        "role": UserRole.USER,
        "is_active": True,
        "created_at": datetime.now(),
        "updated_at": datetime.now()
    }


@pytest.fixture
def mock_admin_data():
    """Dados de usuário admin para testes"""
    return {
        "name": "Admin Teste",
        "email": "admin@exemplo.com",
        "username": "admin_teste",
        "age": 30,
        "role": UserRole.ADMIN,
        "is_active": True,
        "created_at": datetime.now(),
        "updated_at": datetime.now()
    }


@pytest.fixture
def mock_user(mock_user_data):
    """Mock de usuário comum"""
    user = MagicMock(spec=User)
    for key, value in mock_user_data.items():
        setattr(user, key, value)
    user.id = "507f1f77bcf86cd799439011"
    user.hashed_password = get_password_hash("senha123")
    user.password = None
    return user


@pytest.fixture
def mock_admin(mock_admin_data):
    """Mock de usuário admin"""
    admin = MagicMock(spec=User)
    for key, value in mock_admin_data.items():
        setattr(admin, key, value)
    admin.id = "507f1f77bcf86cd799439012"
    admin.hashed_password = get_password_hash("admin123")
    admin.password = None
    return admin


@pytest.fixture
def mock_inactive_user(mock_user_data):
    """Mock de usuário inativo"""
    user = MagicMock(spec=User)
    for key, value in mock_user_data.items():
        setattr(user, key, value)
    user.id = "507f1f77bcf86cd799439013"
    user.is_active = False
    user.hashed_password = get_password_hash("senha123")
    return user


@pytest.fixture
def valid_token_payload():
    """Payload válido para token JWT"""
    return {
        "sub": "usuario_teste",
        "role": "user",
        "exp": datetime.utcnow() + timedelta(minutes=30)
    }


@pytest.fixture
def expired_token_payload():
    """Payload expirado para token JWT"""
    return {
        "sub": "usuario_teste",
        "role": "user",
        "exp": datetime.utcnow() - timedelta(minutes=30)
    }


@pytest.fixture
def valid_token(valid_token_payload):
    """Token JWT válido"""
    return jwt.encode(valid_token_payload, SECRET_KEY, algorithm=ALGORITHM)


@pytest.fixture
def expired_token(expired_token_payload):
    """Token JWT expirado"""
    return jwt.encode(expired_token_payload, SECRET_KEY, algorithm=ALGORITHM)


@pytest.fixture
def invalid_token():
    """Token JWT inválido"""
    return "token.invalido.aqui"


@pytest.fixture
def mock_credentials_valid(valid_token):
    """Mock de credenciais HTTP válidas"""
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)


@pytest.fixture
def mock_credentials_expired(expired_token):
    """Mock de credenciais HTTP com token expirado"""
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=expired_token)


@pytest.fixture
def mock_credentials_invalid(invalid_token):
    """Mock de credenciais HTTP com token inválido"""
    return HTTPAuthorizationCredentials(scheme="Bearer", credentials=invalid_token)


@pytest.fixture
def mock_database():
    """Mock das operações de banco de dados"""
    with patch('app.models.User') as mock_user_class:
        mock_user_class.find_one = AsyncMock()
        mock_user_class.find = MagicMock()
        mock_user_class.find_all = MagicMock()
        mock_user_class.get = AsyncMock()
        yield mock_user_class


@pytest.fixture
def password_test_cases():
    """Casos de teste para validação de senhas"""
    return [
        ("senha123", True),
        ("senha_incorreta", False),
        ("", False),
        ("123456", True),
        ("admin123", True)
    ]


@pytest.fixture
def registration_test_cases():
    """Casos de teste para registro de usuários"""
    return [
        {
            "name": "João Silva",
            "email": "joao@teste.com",
            "username": "joao_silva",
            "password": "senha123",
            "age": 25,
            "role": UserRole.USER
        },
        {
            "name": "Maria Admin",
            "email": "maria@admin.com",
            "username": "maria_admin",
            "password": "admin123",
            "age": 30,
            "role": UserRole.ADMIN
        }
    ]
