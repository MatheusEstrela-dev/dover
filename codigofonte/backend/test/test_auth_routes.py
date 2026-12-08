"""
Testes unitários para as rotas de autenticação
"""

import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi.testclient import TestClient
from fastapi import HTTPException, status
from datetime import datetime

from app.auth.routes import router
from app.models import User, UserRole, UserLogin, UserRegister
from app.auth.auth import get_password_hash


class TestRegisterRoute:
    """Testes para rota de registro de usuário"""

    @pytest.mark.asyncio
    async def test_register_user_success(self):
        """Testa registro de usuário com sucesso"""
        user_data = UserRegister(
            name="João Silva",
            email="joao@teste.com",
            username="joao_silva",
            password="senha123",
            age=25,
            role=UserRole.USER
        )

        with patch('app.auth.routes.User') as mock_user_class:
            mock_user_class.find_one = AsyncMock(return_value=None)

            mock_new_user = MagicMock()
            mock_new_user.insert = AsyncMock()
            mock_new_user.name = user_data.name
            mock_new_user.email = user_data.email
            mock_new_user.username = user_data.username
            mock_new_user.age = user_data.age
            mock_new_user.role = user_data.role
            mock_new_user.is_active = True
            mock_new_user.id = "507f1f77bcf86cd799439011"
            mock_new_user.created_at = datetime.now()
            mock_new_user.updated_at = datetime.now()

            mock_user_class.return_value = mock_new_user

            from app.auth.routes import register_user
            result = await register_user(user_data)

            mock_new_user.insert.assert_called_once()
            assert result.name == user_data.name
            assert result.email == user_data.email
            assert result.username == user_data.username
            assert result.role == user_data.role
            assert result.is_active is True

    @pytest.mark.asyncio
    async def test_register_user_duplicate_username(self, mock_user):
        """Testa registro com username já existente"""
        user_data = UserRegister(
            name="João Silva",
            email="joao@teste.com",
            username="usuario_teste",  # Username já existe
            password="senha123",
            age=25,
            role=UserRole.USER
        )

        with patch('app.auth.routes.User.find_one', new_callable=AsyncMock) as mock_find:
            # Simular que username já existe
            mock_find.return_value = mock_user
            
            from app.auth.routes import register_user
            
            with pytest.raises(HTTPException) as exc_info:
                await register_user(user_data)
            
            assert exc_info.value.status_code == 400
            assert "Nome de usuário já está em uso" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_register_user_duplicate_email(self, mock_user):
        """Testa registro com email já existente"""
        user_data = UserRegister(
            name="João Silva",
            email="teste@exemplo.com",  # Email já existe
            username="joao_silva",
            password="senha123",
            age=25,
            role=UserRole.USER
        )

        with patch('app.auth.routes.User.find_one', new_callable=AsyncMock) as mock_find:
            # Primeira chamada (username) retorna None, segunda (email) retorna usuário existente
            mock_find.side_effect = [None, mock_user]
            
            from app.auth.routes import register_user
            
            with pytest.raises(HTTPException) as exc_info:
                await register_user(user_data)
            
            assert exc_info.value.status_code == 400
            assert "Email já está em uso" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_register_user_without_username(self):
        """Testa registro sem username (deve ser gerado automaticamente)"""
        user_data = UserRegister(
            name="João Silva",
            email="joao@teste.com",
            password="senha123",
            age=25,
            role=UserRole.USER
        )

        with patch('app.auth.routes.User') as mock_user_class:
            mock_user_class.find_one = AsyncMock(return_value=None)

            mock_new_user = MagicMock()
            mock_new_user.insert = AsyncMock()
            mock_new_user.name = user_data.name
            mock_new_user.email = user_data.email
            mock_new_user.username = "joao"  # Simula o username gerado
            mock_new_user.age = user_data.age
            mock_new_user.role = user_data.role
            mock_new_user.is_active = True
            mock_new_user.id = "507f1f77bcf86cd799439011"
            mock_new_user.created_at = datetime.now()
            mock_new_user.updated_at = datetime.now()

            mock_user_class.return_value = mock_new_user
            
            from app.auth.routes import register_user
            result = await register_user(user_data)
            
            mock_new_user.insert.assert_called_once()
            assert result.username == "joao"


class TestLoginRoutes:
    """Testes para rotas de login"""

    @pytest.mark.asyncio
    async def test_login_success(self, mock_user):
        """Testa login com sucesso"""
        login_data = UserLogin(username="usuario_teste", password="senha123")

        with patch('app.auth.routes.authenticate_user', new_callable=AsyncMock) as mock_auth:
            mock_auth.return_value = mock_user
            
            from app.auth.routes import login
            result = await login(login_data)
            
            assert "access_token" in result
            assert result["token_type"] == "bearer"
            assert isinstance(result["access_token"], str)

    @pytest.mark.asyncio
    async def test_login_invalid_credentials(self):
        """Testa login com credenciais inválidas"""
        login_data = UserLogin(username="usuario_inexistente", password="senha_errada")

        with patch('app.auth.routes.authenticate_user', new_callable=AsyncMock) as mock_auth:
            mock_auth.return_value = False
            
            from app.auth.routes import login
            
            with pytest.raises(HTTPException) as exc_info:
                await login(login_data)
            
            assert exc_info.value.status_code == 401
            assert "Credenciais inválidas" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_login_for_access_token_success(self, mock_user):
        """Testa login OAuth2 com sucesso"""
        # Mock do OAuth2PasswordRequestForm
        form_data = MagicMock()
        form_data.username = "usuario_teste"
        form_data.password = "senha123"

        with patch('app.auth.routes.authenticate_user', new_callable=AsyncMock) as mock_auth:
            mock_auth.return_value = mock_user
            
            from app.auth.routes import login_for_access_token
            result = await login_for_access_token(form_data)
            
            assert "access_token" in result
            assert result["token_type"] == "bearer"

    @pytest.mark.asyncio
    async def test_login_for_access_token_invalid_credentials(self):
        """Testa login OAuth2 com credenciais inválidas"""
        form_data = MagicMock()
        form_data.username = "usuario_inexistente"
        form_data.password = "senha_errada"

        with patch('app.auth.routes.authenticate_user', new_callable=AsyncMock) as mock_auth:
            mock_auth.return_value = False
            
            from app.auth.routes import login_for_access_token
            
            with pytest.raises(HTTPException) as exc_info:
                await login_for_access_token(form_data)
            
            assert exc_info.value.status_code == 401


class TestUserInfoRoutes:
    """Testes para rotas de informações do usuário"""

    @pytest.mark.asyncio
    async def test_read_users_me_success(self, mock_user):
        """Testa obtenção de informações do usuário atual"""
        from app.auth.routes import read_users_me
        result = await read_users_me(mock_user)
        
        assert result.name == mock_user.name
        assert result.email == mock_user.email
        assert result.username == mock_user.username
        assert result.age == mock_user.age
        assert result.role == mock_user.role
        assert result.is_active == mock_user.is_active

    @pytest.mark.asyncio
    async def test_list_users_admin_success(self, mock_admin):
        """Testa listagem de usuários por admin"""
        mock_users = [mock_admin, MagicMock()]
        mock_users[1].id = "507f1f77bcf86cd799439012"
        mock_users[1].name = "Outro Usuário"
        mock_users[1].email = "outro@teste.com"
        mock_users[1].username = "outro_user"
        mock_users[1].age = 30
        mock_users[1].role = UserRole.USER
        mock_users[1].is_active = True
        mock_users[1].created_at = datetime.now()

        with patch('app.auth.routes.User.find_all') as mock_find_all:
            mock_find_all.return_value.to_list = AsyncMock(return_value=mock_users)
            
            from app.auth.routes import list_users
            result = await list_users(mock_admin)
            
            assert len(result) == 2
            assert result[0].name == mock_admin.name
            assert result[1].name == "Outro Usuário"

    @pytest.mark.asyncio
    async def test_logout_success(self, mock_user):
        """Testa logout com sucesso"""
        from app.auth.routes import logout
        result = await logout(mock_user)
        
        assert "message" in result
        assert "Logout realizado com sucesso" in result["message"]


class TestUserManagementRoutes:
    """Testes para rotas de gerenciamento de usuários"""

    @pytest.mark.asyncio
    async def test_toggle_user_status_success(self, mock_admin, mock_user):
        """Testa ativação/desativação de usuário"""
        user_id = "507f1f77bcf86cd799439011"
        original_status = mock_user.is_active

        with patch('app.auth.routes.User.get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_user
            mock_user.save = AsyncMock()
            
            from app.auth.routes import toggle_user_status
            result = await toggle_user_status(user_id, mock_admin)
            
            # Verificar se o status foi alterado
            assert mock_user.is_active != original_status
            mock_user.save.assert_called_once()
            
            # Verificar resposta
            assert "message" in result
            assert "user" in result

    @pytest.mark.asyncio
    async def test_toggle_user_status_user_not_found(self, mock_admin):
        """Testa ativação/desativação de usuário inexistente"""
        user_id = "507f1f77bcf86cd799439999"

        with patch('app.auth.routes.User.get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = None
            
            from app.auth.routes import toggle_user_status
            
            with pytest.raises(HTTPException) as exc_info:
                await toggle_user_status(user_id, mock_admin)
            
            assert exc_info.value.status_code == 404
            assert "Usuário não encontrado" in str(exc_info.value.detail)

    @pytest.mark.asyncio
    async def test_change_user_role_success(self, mock_admin, mock_user):
        """Testa alteração de role de usuário"""
        user_id = "507f1f77bcf86cd799439011"
        new_role = UserRole.ADMIN

        with patch('app.auth.routes.User.get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = mock_user
            mock_user.save = AsyncMock()
            
            from app.auth.routes import change_user_role
            result = await change_user_role(user_id, new_role, mock_admin)
            
            # Verificar se o role foi alterado
            assert mock_user.role == new_role
            mock_user.save.assert_called_once()
            
            # Verificar resposta
            assert "message" in result
            assert "user" in result

    @pytest.mark.asyncio
    async def test_change_user_role_user_not_found(self, mock_admin):
        """Testa alteração de role de usuário inexistente"""
        user_id = "507f1f77bcf86cd799439999"
        new_role = UserRole.ADMIN

        with patch('app.auth.routes.User.get', new_callable=AsyncMock) as mock_get:
            mock_get.return_value = None
            
            from app.auth.routes import change_user_role
            
            with pytest.raises(HTTPException) as exc_info:
                await change_user_role(user_id, new_role, mock_admin)
            
            assert exc_info.value.status_code == 404
            assert "Usuário não encontrado" in str(exc_info.value.detail)


class TestProtectedRoutes:
    """Testes para rotas protegidas"""

    @pytest.mark.asyncio
    async def test_admin_only_route_success(self, mock_admin):
        """Testa rota exclusiva para admin"""
        from app.auth.routes import admin_only_route
        result = await admin_only_route(mock_admin)
        
        assert "message" in result
        assert "Esta é uma rota exclusiva para administradores!" in result["message"]
        assert result["user"] == mock_admin.username
        assert result["role"] == mock_admin.role

    @pytest.mark.asyncio
    async def test_user_area_with_user(self, mock_user):
        """Testa área do usuário com usuário comum"""
        from app.auth.routes import user_area
        result = await user_area(mock_user)
        
        assert "message" in result
        assert "Bem-vindo à área do usuário!" in result["message"]
        assert result["user"] == mock_user.username
        assert result["role"] == mock_user.role

    @pytest.mark.asyncio
    async def test_user_area_with_admin(self, mock_admin):
        """Testa área do usuário com admin"""
        from app.auth.routes import user_area
        result = await user_area(mock_admin)
        
        assert "message" in result
        assert result["role"] == mock_admin.role

    @pytest.mark.asyncio
    async def test_protected_route_success(self, mock_user):
        """Testa rota protegida com usuário autenticado"""
        from app.auth.routes import protected_route
        result = await protected_route(mock_user)
        
        assert "message" in result
        assert "Esta é uma rota protegida!" in result["message"]
        assert result["user"] == mock_user.username
        assert result["role"] == mock_user.role
        assert result["access_granted"] is True


class TestRouteValidations:
    """Testes para validações específicas das rotas"""

    @pytest.mark.asyncio
    async def test_register_password_hashing(self):
        """Testa se a senha é hasheada no registro"""
        user_data = UserRegister(
            name="Teste Hash",
            email="hash@teste.com",
            password="senha_original",
            role=UserRole.USER
        )

        with patch('app.auth.routes.User') as mock_user_class, \
             patch('app.auth.routes.get_password_hash') as mock_hash:
            
            mock_user_class.find_one = AsyncMock(return_value=None)
            mock_hash.return_value = "senha_hasheada"
            
            mock_new_user = MagicMock()
            mock_new_user.insert = AsyncMock()
            # Add attributes to avoid validation error
            mock_new_user.name = user_data.name
            mock_new_user.email = user_data.email
            mock_new_user.username = "testhash"
            mock_new_user.age = None
            mock_new_user.role = user_data.role
            mock_new_user.is_active = True
            mock_new_user.id = "test_id"
            mock_new_user.created_at = datetime.now()
            mock_new_user.updated_at = datetime.now()
            
            mock_user_class.return_value = mock_new_user
            
            from app.auth.routes import register_user
            await register_user(user_data)
            
            # Verificar se get_password_hash foi chamado com a senha original
            mock_hash.assert_called_once_with("senha_original")

    @pytest.mark.asyncio
    async def test_login_token_contains_user_data(self, mock_user):
        """Testa se o token de login contém os dados corretos do usuário"""
        login_data = UserLogin(username="usuario_teste", password="senha123")

        with patch('app.auth.routes.authenticate_user', new_callable=AsyncMock) as mock_auth, \
             patch('app.auth.routes.create_access_token') as mock_create_token:
            
            mock_auth.return_value = mock_user
            mock_create_token.return_value = "token_teste"
            
            from app.auth.routes import login
            await login(login_data)
            
            # Verificar se create_access_token foi chamado com dados corretos
            call_args = mock_create_token.call_args[1]  # kwargs
            token_data = call_args["data"]
            
            assert token_data["sub"] == mock_user.username
            assert token_data["role"] == mock_user.role

    @pytest.mark.asyncio
    async def test_user_response_excludes_password(self, mock_user):
        """Testa se a resposta do usuário não inclui senha"""
        from app.auth.routes import read_users_me
        result = await read_users_me(mock_user)
        
        # Verificar que não há campos de senha na resposta
        result_dict = result.dict() if hasattr(result, 'dict') else result.__dict__
        assert "password" not in result_dict
        assert "hashed_password" not in result_dict
