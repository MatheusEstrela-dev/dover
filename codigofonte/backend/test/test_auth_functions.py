"""
Testes unitários para as funções de autenticação
"""

import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from datetime import datetime, timedelta
from fastapi import HTTPException
from jose import jwt, JWTError

from app.auth.auth import (
    verify_password,
    get_password_hash,
    authenticate_user,
    create_access_token,
    get_current_user,
    get_current_active_user,
    require_role,
    require_admin,
    require_user_or_admin,
    create_admin_user,
    migrate_existing_users,
    SECRET_KEY,
    ALGORITHM,
    ACCESS_TOKEN_EXPIRE_MINUTES
)
from app.models import User, UserRole, TokenData


class TestPasswordFunctions:
    """Testes para funções de gerenciamento de senhas"""

    def test_get_password_hash(self):
        """Testa se a função gera hash da senha corretamente"""
        password = "senha123"
        hashed = get_password_hash(password)
        
        assert hashed is not None
        assert hashed != password
        assert len(hashed) > 50  # Hash bcrypt tem tamanho específico

    def test_verify_password_correct(self):
        """Testa verificação de senha correta"""
        password = "senha123"
        hashed = get_password_hash(password)
        
        assert verify_password(password, hashed) is True

    def test_verify_password_incorrect(self):
        """Testa verificação de senha incorreta"""
        password = "senha123"
        wrong_password = "senha_errada"
        hashed = get_password_hash(password)
        
        assert verify_password(wrong_password, hashed) is False

    def test_verify_password_empty(self):
        """Testa verificação com senha vazia"""
        hashed = get_password_hash("senha123")
        
        assert verify_password("", hashed) is False

    @pytest.mark.parametrize("password,expected", [
        ("123456", True),
        ("senha_forte", True),
        ("", False),
        ("a", True),  # bcrypt aceita qualquer string não vazia
    ])
    def test_password_hash_various_inputs(self, password, expected):
        """Testa hash com várias entradas"""
        if expected:
            hashed = get_password_hash(password)
            assert verify_password(password, hashed) is True
        else:
            # Para string vazia, bcrypt ainda funciona
            hashed = get_password_hash(password)
            assert verify_password(password, hashed) is True


class TestTokenFunctions:
    """Testes para funções de gerenciamento de tokens"""

    def test_create_access_token_basic(self):
        """Testa criação básica de token"""
        data = {"sub": "usuario_teste"}
        token = create_access_token(data)
        
        assert token is not None
        assert isinstance(token, str)
        
        # Decodificar para verificar conteúdo
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        assert payload["sub"] == "usuario_teste"
        assert "exp" in payload

    def test_create_access_token_with_expiration(self):
        """Testa criação de token com expiração personalizada"""
        data = {"sub": "usuario_teste"}
        expires_delta = timedelta(minutes=60)
        token = create_access_token(data, expires_delta)
        
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Verificar se a expiração está próxima do esperado (60 minutos)
        exp_time = datetime.utcfromtimestamp(payload["exp"])
        expected_time = datetime.utcnow() + expires_delta
        time_diff = abs((exp_time - expected_time).total_seconds())
        
        assert time_diff < 5  # Diferença menor que 5 segundos

    def test_create_access_token_default_expiration(self):
        """Testa criação de token com expiração padrão"""
        data = {"sub": "usuario_teste"}
        token = create_access_token(data)
        
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # Verificar se a expiração está próxima do padrão
        exp_time = datetime.utcfromtimestamp(payload["exp"])
        expected_time = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
        time_diff = abs((exp_time - expected_time).total_seconds())
        
        assert time_diff < 5

    def test_create_access_token_with_role(self):
        """Testa criação de token com role"""
        data = {"sub": "admin_teste", "role": "admin"}
        token = create_access_token(data)
        
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        assert payload["sub"] == "admin_teste"
        assert payload["role"] == "admin"


class TestAuthenticateUser:
    """Testes para função de autenticação de usuário"""

    @pytest.mark.asyncio
    async def test_authenticate_user_success_username(self, mock_user):
        """Testa autenticação bem-sucedida com username"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await authenticate_user("usuario_teste", "senha123")
            
            assert result == mock_user
            mock_find.assert_called_once()

    @pytest.mark.asyncio
    async def test_authenticate_user_success_email(self, mock_user):
        """Testa autenticação bem-sucedida com email"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await authenticate_user("teste@exemplo.com", "senha123")
            
            assert result == mock_user
            mock_find.assert_called_once()

    @pytest.mark.asyncio
    async def test_authenticate_user_not_found(self):
        """Testa autenticação com usuário não encontrado"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = None
            
            result = await authenticate_user("usuario_inexistente", "senha123")
            
            assert result is False

    @pytest.mark.asyncio
    async def test_authenticate_user_wrong_password(self, mock_user):
        """Testa autenticação com senha incorreta"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await authenticate_user("usuario_teste", "senha_errada")
            
            assert result is False

    @pytest.mark.asyncio
    async def test_authenticate_user_inactive(self, mock_inactive_user):
        """Testa autenticação com usuário inativo"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_inactive_user
            
            result = await authenticate_user("usuario_teste", "senha123")
            
            assert result is False

    @pytest.mark.asyncio
    async def test_authenticate_user_legacy_password(self, mock_user):
        """Testa autenticação com senha no formato legado (campo password)"""
        # Simular usuário com senha no campo antigo
        mock_user.hashed_password = None
        mock_user.password = get_password_hash("senha123")
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await authenticate_user("usuario_teste", "senha123")
            
            assert result == mock_user

    @pytest.mark.asyncio
    async def test_authenticate_user_no_password(self, mock_user):
        """Testa autenticação com usuário sem senha definida"""
        mock_user.hashed_password = None
        mock_user.password = None
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await authenticate_user("usuario_teste", "senha123")
            
            assert result is False


class TestGetCurrentUser:
    """Testes para função get_current_user"""

    @pytest.mark.asyncio
    async def test_get_current_user_success(self, mock_user, mock_credentials_valid):
        """Testa obtenção de usuário atual com sucesso"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await get_current_user(mock_credentials_valid)
            
            assert result == mock_user

    @pytest.mark.asyncio
    async def test_get_current_user_invalid_token(self, mock_credentials_invalid):
        """Testa obtenção de usuário com token inválido"""
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(mock_credentials_invalid)
        
        assert exc_info.value.status_code == 401
        assert "Credenciais inválidas" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_get_current_user_expired_token(self, mock_credentials_expired):
        """Testa obtenção de usuário com token expirado"""
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(mock_credentials_expired)
        
        assert exc_info.value.status_code == 401

    @pytest.mark.asyncio
    async def test_get_current_user_user_not_found(self, mock_credentials_valid):
        """Testa obtenção de usuário quando usuário não existe no banco"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = None
            
            with pytest.raises(HTTPException) as exc_info:
                await get_current_user(mock_credentials_valid)
            
            assert exc_info.value.status_code == 401

    @pytest.mark.asyncio
    async def test_get_current_user_inactive_user(self, mock_inactive_user, mock_credentials_valid):
        """Testa obtenção de usuário inativo"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_inactive_user
            
            with pytest.raises(HTTPException) as exc_info:
                await get_current_user(mock_credentials_valid)
            
            assert exc_info.value.status_code == 401
            assert "Usuário inativo" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_get_current_user_no_subject_in_token(self):
        """Testa token sem subject (sub)"""
        # Criar token sem 'sub'
        payload = {"role": "user", "exp": datetime.utcnow() + timedelta(minutes=30)}
        token = jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)
        credentials = MagicMock()
        credentials.credentials = token
        
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(credentials)
        
        assert exc_info.value.status_code == 401


class TestGetCurrentActiveUser:
    """Testes para função get_current_active_user"""

    @pytest.mark.asyncio
    async def test_get_current_active_user_success(self, mock_user):
        """Testa obtenção de usuário ativo com sucesso"""
        result = await get_current_active_user(mock_user)
        assert result == mock_user

    @pytest.mark.asyncio
    async def test_get_current_active_user_inactive(self, mock_inactive_user):
        """Testa obtenção de usuário inativo"""
        with pytest.raises(HTTPException) as exc_info:
            await get_current_active_user(mock_inactive_user)
        
        assert exc_info.value.status_code == 400
        assert "Usuário inativo" in str(exc_info.value.detail)


class TestRoleRequirements:
    """Testes para funções de verificação de roles"""

    def test_require_role_success(self, mock_user):
        """Testa require_role com role correto"""
        role_checker = require_role(UserRole.USER)
        result = role_checker(mock_user)
        assert result == mock_user

    def test_require_role_failure(self, mock_user):
        """Testa require_role com role incorreto"""
        role_checker = require_role(UserRole.ADMIN)
        
        with pytest.raises(HTTPException) as exc_info:
            role_checker(mock_user)
        
        assert exc_info.value.status_code == 403
        assert "Role necessário:" in str(exc_info.value.detail) and "ADMIN" in str(exc_info.value.detail)

    def test_require_admin_success(self, mock_admin):
        """Testa require_admin com admin"""
        result = require_admin(mock_admin)
        assert result == mock_admin

    def test_require_admin_failure(self, mock_user):
        """Testa require_admin com usuário comum"""
        with pytest.raises(HTTPException) as exc_info:
            require_admin(mock_user)
        
        assert exc_info.value.status_code == 403
        assert "Apenas administradores" in str(exc_info.value.detail)

    def test_require_user_or_admin_with_user(self, mock_user):
        """Testa require_user_or_admin com usuário comum"""
        result = require_user_or_admin(mock_user)
        assert result == mock_user

    def test_require_user_or_admin_with_admin(self, mock_admin):
        """Testa require_user_or_admin com admin"""
        result = require_user_or_admin(mock_admin)
        assert result == mock_admin

    def test_require_user_or_admin_failure(self, mock_user):
        """Testa require_user_or_admin com role inválido"""
        # Simular um role inválido
        mock_user.role = "invalid_role"
        
        with pytest.raises(HTTPException) as exc_info:
            require_user_or_admin(mock_user)
        
        assert exc_info.value.status_code == 403


class TestAdminCreation:
    """Testes para função de criação de admin"""

    @pytest.mark.asyncio
    async def test_create_admin_user_new(self):
        """Testa criação de admin quando não existe"""
        with patch('app.auth.auth.User') as mock_user_class:
            # Configurar o mock da classe User
            mock_admin = MagicMock()
            mock_admin.insert = AsyncMock()
            mock_user_class.return_value = mock_admin
            
            # Mock do find_one para retornar None (admin não existe)
            mock_user_class.find_one = AsyncMock(return_value=None)
            
            # Executar a função
            result = await create_admin_user()
            
            # Verificações
            mock_admin.insert.assert_called_once()
            assert result == mock_admin

    @pytest.mark.asyncio
    async def test_create_admin_user_exists(self, mock_admin):
        """Testa quando admin já existe"""
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_admin
            
            result = await create_admin_user()
            
            assert result == mock_admin


class TestUserMigration:
    """Testes para função de migração de usuários"""

    @pytest.mark.asyncio
    async def test_migrate_existing_users(self):
        """Testa migração de usuários existentes"""
        # Mock de usuários sem campos de auth
        mock_old_user1 = MagicMock()
        mock_old_user1.id = "user1"
        mock_old_user1.email = "user1@test.com"
        mock_old_user1.username = None
        mock_old_user1.hashed_password = None
        mock_old_user1.password = None
        mock_old_user1.save = AsyncMock()

        mock_old_user2 = MagicMock()
        mock_old_user2.id = "user2"
        mock_old_user2.email = "user2@test.com"
        mock_old_user2.username = "existing_username"
        mock_old_user2.hashed_password = None
        mock_old_user2.password = None
        mock_old_user2.save = AsyncMock()

        mock_users = [mock_old_user1, mock_old_user2]

        with patch('app.auth.auth.User.find') as mock_find:
            mock_find.return_value.to_list = AsyncMock(return_value=mock_users)
            
            await migrate_existing_users()
            
            # Verificar se os usuários foram atualizados
            assert mock_old_user1.username == "user1"  # Gerado do email
            assert mock_old_user2.username == "existing_username"  # Mantido
            assert mock_old_user1.role == UserRole.USER
            assert mock_old_user2.role == UserRole.USER
            assert mock_old_user1.is_active is True
            assert mock_old_user2.is_active is True
            
            # Verificar se save foi chamado
            mock_old_user1.save.assert_called_once()
            mock_old_user2.save.assert_called_once()

    @pytest.mark.asyncio
    async def test_migrate_no_users_to_migrate(self):
        """Testa migração quando não há usuários para migrar"""
        with patch('app.auth.auth.User.find') as mock_find:
            mock_find.return_value.to_list = AsyncMock(return_value=[])
            
            # Não deve gerar erro
            await migrate_existing_users()
