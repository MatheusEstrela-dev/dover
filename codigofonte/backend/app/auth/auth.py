"""
Módulo de autenticação JWT
Contém funções para autenticação, autorização e gerenciamento de tokens
"""

from datetime import datetime, timedelta
from typing import Optional, Union
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError, jwt
import bcrypt
from app.models import User, TokenData, UserRole
import os
from bson import ObjectId # Importar ObjectId

# Configurações de segurança
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-super-secret-jwt-key-here")
ALGORITHM = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("JWT_EXPIRE_MINUTES", "30"))

# Configuração para bcrypt
BCRYPT_ROUNDS = 12

# Esquema de segurança HTTP Bearer
security = HTTPBearer()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifica se a senha está correta"""
    if isinstance(plain_password, str):
        plain_password = plain_password.encode('utf-8')
    if isinstance(hashed_password, str):
        hashed_password = hashed_password.encode('utf-8')
    return bcrypt.checkpw(plain_password, hashed_password)


def get_password_hash(password: str) -> str:
    """Gera hash da senha"""
    if isinstance(password, str):
        password = password.encode('utf-8')
    salt = bcrypt.gensalt(rounds=BCRYPT_ROUNDS)
    hashed = bcrypt.hashpw(password, salt)
    return hashed.decode('utf-8')


async def authenticate_user(username: str, password: str) -> Union[User, bool]:
    """Autentica usuário com username/email e senha"""
    # Buscar por username ou email (compatível com dados existentes)
    user = await User.find_one(
        {"$or": [{"username": username}, {"email": username}, {"name": username}]}
    )
    
    if not user:
        return False
    
    # Verificar senha - usar hashed_password se existir, senão password (para compatibilidade)
    stored_password = user.hashed_password or user.password
    if not stored_password or not verify_password(password, stored_password):
        return False
    
    if not user.is_active:
        return False
    
    return user


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    """Cria token JWT"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    
    return encoded_jwt


# ====================================================================
# FUNÇÃO CORRIGIDA
# ====================================================================
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> User:
    """Obtém o usuário atual a partir do token JWT"""
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Credenciais inválidas",
        headers={"WWW-Authenticate": "Bearer"},
    )
    
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        
        # 1. Obter o ID do usuário do "subject" (sub) do token
        user_id: str = payload.get("sub")
        
        if user_id is None:
            raise credentials_exception
            
        # (Opcional) Você pode verificar o 'role' aqui se necessário
        # user_role: str = payload.get("role")

    except JWTError:
        # Se o token for inválido ou expirado
        raise credentials_exception
    
    # 2. CORREÇÃO: Buscar o usuário pelo 'id' (ObjectId), não pelo username/email
    try:
        user = await User.get(ObjectId(user_id))
    except Exception:
        # Lida com IDs malformados ou outros erros de banco
        raise credentials_exception
    
    if user is None:
        raise credentials_exception
    
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuário inativo"
        )
    
    return user
# ====================================================================
# FIM DA CORREÇÃO
# ====================================================================


async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    """Obtém usuário ativo atual"""
    # Esta função agora é um pouco redundante, pois get_current_user já checa is_active
    # Mas vamos manter por consistência
    if not current_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Usuário inativo"
        )
    return current_user


def require_role(required_role: UserRole):
    """Decorator para exigir um role específico"""
    def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        if current_user.role != required_role:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Acesso negado. Role necessário: {required_role}"
            )
        return current_user
    return role_checker


def require_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """Exige que o usuário seja admin"""
    if current_user.role != UserRole.ADMIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso negado. Apenas administradores podem acessar este recurso."
        )
    return current_user


def require_user_or_admin(current_user: User = Depends(get_current_active_user)) -> User:
    """Permite acesso para usuários comuns ou admins"""
    if current_user.role not in [UserRole.USER, UserRole.ADMIN]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Acesso negado."
        )
    return current_user


async def create_admin_user():
    """Cria usuário admin padrão se não existir"""
    admin_exists = await User.find_one({"role": UserRole.ADMIN})
    
    if not admin_exists:
        # Em deploy público, defina ADMIN_PASSWORD; sem ela, mantém a senha padrão de desenvolvimento.
        senha_do_ambiente = os.getenv("ADMIN_PASSWORD")
        admin_user = User(
            name="Administrador Dover",
            email="admin@dover.com",
            username="admin",
            hashed_password=get_password_hash(senha_do_ambiente or "admin123"),
            role=UserRole.ADMIN,
            is_active=True
        )

        await admin_user.insert()
        if senha_do_ambiente:
            print("✅ Usuário admin criado: username=admin (senha definida em ADMIN_PASSWORD)")
        else:
            print("✅ Usuário admin criado: username=admin, password=admin123")
        return admin_user
    
    return admin_exists


async def migrate_existing_users():
    """Migra usuários existentes para incluir campos de autenticação"""
    users_without_auth = await User.find({"role": {"$exists": False}}).to_list()
    
    for user in users_without_auth:
        # Adicionar campos padrão de autenticação para usuários existentes
        if not user.username:
            user.username = user.email.split('@')[0] if user.email else f"user_{user.id}"
        
        if not user.hashed_password and not user.password:
            # Senha padrão temporária - usuário deve alterar
            user.hashed_password = get_password_hash("123456")
            print(f"⚠️  Usuário {user.email} recebeu senha padrão: 123456")
        
        user.role = UserRole.USER
        user.is_active = True
        
        await user.save()
        print(f"✅ Usuário {user.email} migrado para autenticação")
    
    if users_without_auth:
        print(f"🔄 {len(users_without_auth)} usuários migrados com sucesso!")

