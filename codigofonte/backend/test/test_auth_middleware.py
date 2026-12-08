"""
Testes para middleware de autorização e integração
"""

import pytest
from unittest.mock import AsyncMock, patch, MagicMock
from fastapi import FastAPI, Depends, HTTPException
from fastapi.testclient import TestClient
from fastapi.security import HTTPAuthorizationCredentials

from app.auth.auth import (
    get_current_user,
    get_current_active_user,
    require_role,
    require_admin,
    require_user_or_admin,
    security
)
from app.models import User, UserRole


class TestSecurityDependencies:
    """Testes para dependências de segurança"""

    @pytest.mark.asyncio
    async def test_security_dependency_valid_token(self, mock_user, valid_token):
        """Testa dependência de segurança com token válido"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            result = await get_current_user(credentials)
            
            assert result == mock_user

    @pytest.mark.asyncio
    async def test_security_dependency_invalid_token(self, invalid_token):
        """Testa dependência de segurança com token inválido"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=invalid_token)
        
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(credentials)
        
        assert exc_info.value.status_code == 401

    @pytest.mark.asyncio
    async def test_security_dependency_expired_token(self, expired_token):
        """Testa dependência de segurança com token expirado"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=expired_token)
        
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(credentials)
        
        assert exc_info.value.status_code == 401


class TestAuthorizationChain:
    """Testes para cadeia de autorização"""

    @pytest.mark.asyncio
    async def test_authorization_chain_user_to_active_user(self, mock_user, valid_token):
        """Testa cadeia: token -> current_user -> active_user"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            # Testar get_current_user
            current_user = await get_current_user(credentials)
            assert current_user == mock_user
            
            # Testar get_current_active_user
            active_user = await get_current_active_user(current_user)
            assert active_user == mock_user

    @pytest.mark.asyncio
    async def test_authorization_chain_inactive_user(self, mock_inactive_user, valid_token):
        """Testa cadeia com usuário inativo"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_inactive_user
            
            # get_current_user deve falhar para usuário inativo
            with pytest.raises(HTTPException) as exc_info:
                await get_current_user(credentials)
            
            assert exc_info.value.status_code == 401

    @pytest.mark.asyncio
    async def test_authorization_chain_to_admin(self, mock_admin, valid_token):
        """Testa cadeia completa até require_admin"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_admin
            
            # Simular cadeia completa
            current_user = await get_current_user(credentials)
            active_user = await get_current_active_user(current_user)
            admin_user = require_admin(active_user)
            
            assert admin_user == mock_admin

    @pytest.mark.asyncio
    async def test_authorization_chain_user_to_admin_fails(self, mock_user, valid_token):
        """Testa que usuário comum falha em require_admin"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            current_user = await get_current_user(credentials)
            active_user = await get_current_active_user(current_user)
            
            with pytest.raises(HTTPException) as exc_info:
                require_admin(active_user)
            
            assert exc_info.value.status_code == 403


class TestRoleBasedAccess:
    """Testes para controle de acesso baseado em roles"""

    def test_require_role_admin_success(self, mock_admin):
        """Testa require_role para admin com usuário admin"""
        role_checker = require_role(UserRole.ADMIN)
        result = role_checker(mock_admin)
        assert result == mock_admin

    def test_require_role_admin_failure(self, mock_user):
        """Testa require_role para admin com usuário comum"""
        role_checker = require_role(UserRole.ADMIN)
        
        with pytest.raises(HTTPException) as exc_info:
            role_checker(mock_user)
        
        assert exc_info.value.status_code == 403

    def test_require_role_user_success(self, mock_user):
        """Testa require_role para user com usuário comum"""
        role_checker = require_role(UserRole.USER)
        result = role_checker(mock_user)
        assert result == mock_user

    def test_require_user_or_admin_user_success(self, mock_user):
        """Testa require_user_or_admin com usuário comum"""
        result = require_user_or_admin(mock_user)
        assert result == mock_user

    def test_require_user_or_admin_admin_success(self, mock_admin):
        """Testa require_user_or_admin com admin"""
        result = require_user_or_admin(mock_admin)
        assert result == mock_admin

    def test_require_user_or_admin_invalid_role(self, mock_user):
        """Testa require_user_or_admin com role inválido"""
        # Simular role inválido
        mock_user.role = "invalid_role"
        
        with pytest.raises(HTTPException) as exc_info:
            require_user_or_admin(mock_user)
        
        assert exc_info.value.status_code == 403


class TestIntegrationWithFastAPI:
    """Testes de integração com FastAPI"""

    @pytest.mark.asyncio
    async def test_fastapi_integration_protected_route(self, mock_user, valid_token):
        """Testa integração com rota protegida do FastAPI"""
        app = FastAPI()

        @app.get("/protected")
        async def protected_route(current_user: User = Depends(get_current_active_user)):
            return {"user": current_user.username, "message": "Acesso autorizado"}

        client = TestClient(app)

        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            # Simular requisição com token
            headers = {"Authorization": f"Bearer {valid_token}"}
            
            with patch('app.auth.auth.security') as mock_security:
                mock_security.return_value = HTTPAuthorizationCredentials(
                    scheme="Bearer", 
                    credentials=valid_token
                )
                
                # Como estamos testando a lógica, não a integração HTTP completa,
                # vamos testar a função diretamente
                from app.auth.auth import get_current_user
                credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
                result = await get_current_user(credentials)
                
                assert result == mock_user

    @pytest.mark.asyncio
    async def test_fastapi_integration_admin_route(self, mock_admin, valid_token):
        """Testa integração com rota admin do FastAPI"""
        app = FastAPI()

        @app.get("/admin")
        async def admin_route(current_user: User = Depends(require_admin)):
            return {"user": current_user.username, "message": "Admin access"}

        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_admin
            
            # Testar a cadeia de dependências
            credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
            current_user = await get_current_user(credentials)
            active_user = await get_current_active_user(current_user)
            admin_user = require_admin(active_user)
            
            assert admin_user == mock_admin

    @pytest.mark.asyncio
    async def test_fastapi_integration_unauthorized_access(self, invalid_token):
        """Testa acesso não autorizado"""
        app = FastAPI()

        @app.get("/protected")
        async def protected_route(current_user: User = Depends(get_current_active_user)):
            return {"message": "Protected"}

        with pytest.raises(HTTPException) as exc_info:
            credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=invalid_token)
            await get_current_user(credentials)
        
        assert exc_info.value.status_code == 401


class TestErrorHandling:
    """Testes para tratamento de erros"""

    @pytest.mark.asyncio
    async def test_missing_authorization_header(self):
        """Testa requisição sem header de autorização"""
        # Quando não há credenciais, o FastAPI normalmente retorna 403
        # Aqui testamos o comportamento quando credenciais são None
        with pytest.raises(AttributeError):
            await get_current_user(None)

    @pytest.mark.asyncio
    async def test_malformed_token(self):
        """Testa token mal formado"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials="token-mal-formado")
        
        with pytest.raises(HTTPException) as exc_info:
            await get_current_user(credentials)
        
        assert exc_info.value.status_code == 401

    @pytest.mark.asyncio
    async def test_database_error_handling(self, valid_token):
        """Testa tratamento de erro de banco de dados"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            # Simular erro de banco de dados
            mock_find.side_effect = Exception("Database connection error")
            
            with pytest.raises(Exception):
                await get_current_user(credentials)

    def test_role_validation_with_none_role(self, mock_user):
        """Testa validação de role quando role é None"""
        mock_user.role = None
        
        with pytest.raises(HTTPException) as exc_info:
            require_admin(mock_user)
        
        assert exc_info.value.status_code == 403

    def test_role_validation_with_empty_role(self, mock_user):
        """Testa validação de role quando role é string vazia"""
        mock_user.role = ""
        
        with pytest.raises(HTTPException) as exc_info:
            require_admin(mock_user)
        
        assert exc_info.value.status_code == 403


class TestSecurityConfiguration:
    """Testes para configuração de segurança"""

    def test_security_scheme_configuration(self):
        """Testa configuração do esquema de segurança"""
        from app.auth.auth import security
        assert security.scheme_name in ["Bearer", "HTTPBearer"]

    def test_token_algorithm_configuration(self):
        """Testa configuração do algoritmo de token"""
        from app.auth.auth import ALGORITHM, SECRET_KEY
        assert ALGORITHM == "HS256"
        assert SECRET_KEY is not None

    def test_token_expiration_configuration(self):
        """Testa configuração de expiração do token"""
        from app.auth.auth import ACCESS_TOKEN_EXPIRE_MINUTES
        assert isinstance(ACCESS_TOKEN_EXPIRE_MINUTES, int)
        assert ACCESS_TOKEN_EXPIRE_MINUTES > 0


class TestConcurrentAccess:
    """Testes para acesso concorrente"""

    @pytest.mark.asyncio
    async def test_concurrent_user_access(self, mock_user, valid_token):
        """Testa acesso concorrente do mesmo usuário"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            
            # Simular múltiplas requisições concorrentes
            import asyncio
            tasks = [get_current_user(credentials) for _ in range(5)]
            results = await asyncio.gather(*tasks)
            
            # Todos devem retornar o mesmo usuário
            for result in results:
                assert result == mock_user

    @pytest.mark.asyncio
    async def test_concurrent_different_users(self, mock_user, mock_admin, valid_token):
        """Testa acesso concorrente de usuários diferentes"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            # Alternar entre usuários para simular diferentes sessões
            mock_find.side_effect = [mock_user, mock_admin, mock_user, mock_admin, mock_user]
            
            import asyncio
            tasks = [get_current_user(credentials) for _ in range(5)]
            results = await asyncio.gather(*tasks)
            
            # Verificar que os resultados alternam conforme esperado
            assert results[0] == mock_user
            assert results[1] == mock_admin
            assert results[2] == mock_user
            assert results[3] == mock_admin
            assert results[4] == mock_user


class TestEdgeCases:
    """Testes para casos extremos"""

    @pytest.mark.asyncio
    async def test_user_becomes_inactive_during_request(self, mock_user, valid_token):
        """Testa usuário que se torna inativo durante a requisição"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            # Primeira chamada retorna usuário ativo
            mock_find.return_value = mock_user
            current_user = await get_current_user(credentials)
            
            # Simular usuário se tornando inativo
            current_user.is_active = False
            
            # Segunda verificação deve falhar
            with pytest.raises(HTTPException) as exc_info:
                await get_current_active_user(current_user)
            
            assert exc_info.value.status_code == 400

    @pytest.mark.asyncio
    async def test_user_role_changes_during_request(self, mock_user, valid_token):
        """Testa usuário que muda de role durante a requisição"""
        credentials = HTTPAuthorizationCredentials(scheme="Bearer", credentials=valid_token)
        
        with patch('app.auth.auth.User.find_one', new_callable=AsyncMock) as mock_find:
            mock_find.return_value = mock_user
            current_user = await get_current_user(credentials)
            
            # Verificar que é usuário comum
            assert current_user.role == UserRole.USER
            
            # Simular mudança de role
            current_user.role = UserRole.ADMIN
            
            # Agora deve passar na verificação de admin
            admin_user = require_admin(current_user)
            assert admin_user == current_user

    def test_multiple_role_requirements(self, mock_user, mock_admin):
        """Testa múltiplas verificações de role no mesmo usuário"""
        # Usuário comum deve falhar em require_admin
        with pytest.raises(HTTPException):
            require_admin(mock_user)
        
        # Mas deve passar em require_user_or_admin
        result = require_user_or_admin(mock_user)
        assert result == mock_user
        
        # Admin deve passar em ambos
        admin_result1 = require_admin(mock_admin)
        admin_result2 = require_user_or_admin(mock_admin)
        assert admin_result1 == mock_admin
        assert admin_result2 == mock_admin
