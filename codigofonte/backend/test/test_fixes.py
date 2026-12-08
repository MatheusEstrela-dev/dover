#!/usr/bin/env python3
"""
Correções rápidas para testes que estão falhando
"""

import pytest
import asyncio
from unittest.mock import patch, MagicMock, AsyncMock
from app.models import UserRegister, UserRole
from app.auth.auth import create_admin_user


class TestQuickFixes:
    """Testes corrigidos com mocks apropriados"""
    
    @pytest.mark.asyncio
    async def test_create_admin_user_fixed(self):
        """Testa criação de admin com mocks corretos"""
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
    async def test_register_user_fixed(self):
        """Testa registro de usuário com mocks corretos"""
        from app.auth.routes import register_user
        from datetime import datetime
        
        user_data = UserRegister(
            name="Test User",
            username="testuser",
            email="test@test.com",
            age=25,
            password="senha123"
        )
        
        with patch('app.auth.routes.User') as mock_user_class:
            # Mock da instância do usuário
            mock_user_instance = MagicMock()
            mock_user_instance.insert = AsyncMock()
            mock_user_instance.name = user_data.name
            mock_user_instance.username = user_data.username
            mock_user_instance.email = user_data.email
            mock_user_instance.age = user_data.age
            mock_user_instance.role = UserRole.USER
            mock_user_instance.is_active = True
            mock_user_instance.id = "some_test_id"
            mock_user_instance.created_at = datetime.now()
            mock_user_instance.updated_at = datetime.now()

            mock_user_class.return_value = mock_user_instance
            
            # Mock dos métodos estáticos
            mock_user_class.find_one = AsyncMock(return_value=None)
            
            # Mock da função de hash
            with patch('app.auth.routes.get_password_hash', return_value="hashed_password"):
                result = await register_user(user_data)
                
                # Verificações
                mock_user_instance.insert.assert_called_once()
                assert result.username == user_data.username
                assert result.email == user_data.email


if __name__ == "__main__":
    """Execução standalone"""
    print("🔧 Executando correções de teste...")
    
    # Testar criação de admin
    async def test_admin():
        try:
            test_instance = TestQuickFixes()
            await test_instance.test_create_admin_user_fixed()
            print("✅ Teste de criação de admin corrigido")
        except Exception as e:
            print(f"❌ Erro no teste de admin: {e}")
    
    # Testar registro de usuário
    async def test_register():
        try:
            test_instance = TestQuickFixes()
            await test_instance.test_register_user_fixed()
            print("✅ Teste de registro corrigido")
        except Exception as e:
            print(f"❌ Erro no teste de registro: {e}")
    
    # Executar testes
    asyncio.run(test_admin())
    asyncio.run(test_register())
    
    print("🔧 Correções concluídas")
