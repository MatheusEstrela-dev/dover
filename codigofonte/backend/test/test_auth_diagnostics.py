#!/usr/bin/env python3
"""
Testes diagnósticos para autenticação
Combina test_auth_fix.py e test_bcrypt.py em um único arquivo de diagnóstico
"""

import sys
import pytest
from unittest.mock import patch

# Testes básicos de bcrypt
class TestBcryptDiagnostics:
    """Testes diagnósticos para bcrypt"""
    
    def test_bcrypt_import(self):
        """Testa importação do bcrypt"""
        import bcrypt
        assert bcrypt is not None
    
    def test_bcrypt_basic_operations(self):
        """Testa operações básicas do bcrypt"""
        import bcrypt
        
        password = b"senha123"
        hashed = bcrypt.hashpw(password, bcrypt.gensalt())
        
        assert hashed is not None
        assert bcrypt.checkpw(password, hashed)
        assert not bcrypt.checkpw(b"senha_errada", hashed)

    def test_passlib_import(self):
        """Testa importação do passlib"""
        try:
            from passlib.context import CryptContext
            assert CryptContext is not None
        except ImportError:
            pytest.skip("passlib não disponível")

    def test_passlib_basic_operations(self):
        """Testa operações básicas do passlib"""
        try:
            from passlib.context import CryptContext
            
            pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
            
            password = "senha123"
            hashed = pwd_context.hash(password)
            
            assert hashed is not None
            assert pwd_context.verify(password, hashed)
            assert not pwd_context.verify("senha_errada", hashed)
            
        except ImportError:
            pytest.skip("passlib não disponível")


class TestAuthFunctionsDiagnostics:
    """Testes diagnósticos para funções de auth"""
    
    def test_auth_functions_import(self):
        """Testa importação das funções de auth"""
        from app.auth.auth import get_password_hash, verify_password
        assert get_password_hash is not None
        assert verify_password is not None
    
    def test_password_hashing_workflow(self):
        """Testa fluxo completo de hash e verificação"""
        from app.auth.auth import get_password_hash, verify_password
        
        password = "senha123"
        hashed = get_password_hash(password)
        
        assert hashed is not None
        assert len(hashed) > 0
        assert verify_password(password, hashed)
        assert not verify_password("senha_errada", hashed)
    
    def test_password_edge_cases(self):
        """Testa casos extremos de senhas"""
        from app.auth.auth import get_password_hash, verify_password
        
        # Senha vazia
        empty_password = ""
        empty_hash = get_password_hash(empty_password)
        assert verify_password(empty_password, empty_hash)
        
        # Senha com caracteres especiais
        special_password = "!@#$%^&*()_+-=[]{}|;':\",./<>?"
        special_hash = get_password_hash(special_password)
        assert verify_password(special_password, special_hash)
        
        # Senha muito longa
        long_password = "a" * 100
        long_hash = get_password_hash(long_password)
        assert verify_password(long_password, long_hash)


if __name__ == "__main__":
    """Execução standalone para diagnóstico"""
    print("=== DIAGNÓSTICO DE AUTENTICAÇÃO ===\n")
    
    # Teste bcrypt
    print("1. Testando bcrypt...")
    try:
        import bcrypt
        print("✅ bcrypt importado com sucesso")
        
        password = b"senha123"
        hashed = bcrypt.hashpw(password, bcrypt.gensalt())
        print(f"✅ Hash gerado: {hashed}")
        
        if bcrypt.checkpw(password, hashed):
            print("✅ Verificação de senha funcionando")
        else:
            print("❌ Verificação de senha falhou")
            
    except Exception as e:
        print(f"❌ Erro no bcrypt: {e}")
    
    print()
    
    # Teste passlib
    print("2. Testando passlib...")
    try:
        from passlib.context import CryptContext
        print("✅ passlib importado com sucesso")
        
        pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
        password = "senha123"
        hashed = pwd_context.hash(password)
        print(f"✅ Hash passlib gerado: {hashed[:50]}...")
        
        if pwd_context.verify(password, hashed):
            print("✅ Verificação passlib funcionando")
        else:
            print("❌ Verificação passlib falhou")
            
    except Exception as e:
        print(f"❌ Erro no passlib: {e}")
    
    print()
    
    # Teste funções de auth
    print("3. Testando funções de auth...")
    try:
        sys.path.append('/app')
        from app.auth.auth import get_password_hash, verify_password
        
        print("✅ Funções importadas com sucesso")
        
        password = "senha123"
        hashed = get_password_hash(password)
        print(f"✅ Hash gerado: {hashed}")
        
        if verify_password(password, hashed):
            print("✅ Verificação de senha funcionando")
        else:
            print("❌ Verificação de senha falhou")
            
        if not verify_password("senha_errada", hashed):
            print("✅ Rejeição de senha incorreta funcionando")
        else:
            print("❌ Senha incorreta foi aceita")
            
    except Exception as e:
        print(f"❌ Erro: {e}")
        import traceback
        traceback.print_exc()
    
    print("\n=== FIM DO DIAGNÓSTICO ===")
