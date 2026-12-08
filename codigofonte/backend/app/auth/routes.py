"""
Rotas de autenticação e autorização
"""

from datetime import timedelta
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordRequestForm
from app.models import (
    User, Token, UserLogin, UserRegister, UserResponse, 
    UserRole
)
from .auth import (
    authenticate_user, create_access_token, get_current_active_user,
    get_password_hash, require_admin, require_user_or_admin,
    ACCESS_TOKEN_EXPIRE_MINUTES
)

router = APIRouter(prefix="/auth", tags=["Autenticação"])


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register_user(user_data: UserRegister):
    """Registra um novo usuário"""
    
    # Verificar se username já existe (se fornecido)
    if user_data.username:
        existing_user = await User.find_one({"username": user_data.username})
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Nome de usuário já está em uso"
            )
    
    # Verificar se email já existe
    existing_email = await User.find_one({"email": user_data.email})
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email já está em uso"
        )
    
    # Criar novo usuário
    new_user = User(
        name=user_data.name,
        email=user_data.email,
        username=user_data.username or user_data.email.split('@')[0],
        age=user_data.age,
        hashed_password=get_password_hash(user_data.password),
        role=user_data.role,
        is_active=True
    )
    
    await new_user.insert()
    
    # Retornar dados do usuário (sem senha)
    return UserResponse(
        id=str(new_user.id),
        name=new_user.name,
        email=new_user.email,
        username=new_user.username,
        age=new_user.age,
        role=new_user.role,
        is_active=new_user.is_active,
        created_at=new_user.created_at
    )


# ====================================================================
# FUNÇÃO CORRIGIDA
# ====================================================================
@router.post("/login", response_model=Token)
async def login(user_credentials: UserLogin):
    """Login do usuário"""
    user = await authenticate_user(user_credentials.username, user_credentials.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciais inválidas",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    
    # CORREÇÃO: Usar str(user.id) como 'sub' no token
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role.value}, # Usar .value para o Enum
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}
# ====================================================================
# FIM DA CORREÇÃO
# ====================================================================


# ====================================================================
# FUNÇÃO CORRIGIDA
# ====================================================================
@router.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    """Login OAuth2 (compatível com Postman e outras ferramentas)"""
    user = await authenticate_user(form_data.username, form_data.password)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Credenciais inválidas",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    access_token_expires = timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)

    # CORREÇÃO: Usar str(user.id) como 'sub' no token
    access_token = create_access_token(
        data={"sub": str(user.id), "role": user.role.value}, # Usar .value para o Enum
        expires_delta=access_token_expires
    )
    
    return {"access_token": access_token, "token_type": "bearer"}
# ====================================================================
# FIM DA CORREÇÃO
# ====================================================================


@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_active_user)):
    """Obter informações do usuário atual"""
    # get_current_active_user agora busca pelo ID, então está correto
    return UserResponse(
        id=str(current_user.id),
        name=current_user.name,
        email=current_user.email,
        username=current_user.username,
        age=current_user.age,
        role=current_user.role,
        is_active=current_user.is_active,
        created_at=current_user.created_at
    )


@router.get("/users", response_model=list[UserResponse])
async def list_users(current_user: User = Depends(require_admin)):
    """Listar todos os usuários (apenas admin)"""
    users = await User.find_all().to_list()
    
    return [
        UserResponse(
            id=str(user.id),
            name=user.name,
            email=user.email,
            username=user.username,
            age=user.age,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at
        )
        for user in users
    ]


@router.post("/logout")
async def logout(current_user: User = Depends(get_current_active_user)):
    """Logout do usuário"""
    # Em uma implementação mais robusta, você poderia adicionar o token a uma blacklist
    return {"message": "Logout realizado com sucesso"}


@router.put("/users/{user_id}/toggle-status")
async def toggle_user_status(
    user_id: str,
    current_user: User = Depends(require_admin)
):
    """Ativar/desativar usuário (apenas admin)"""
    # A busca aqui já usava o ID (ObjectId), então está correta
    try:
        user = await User.get(user_id) # Beanie lida com a string para ObjectId
    except Exception:
         raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ID de usuário inválido"
        )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não encontrado"
        )
    
    user.is_active = not user.is_active
    await user.save()
    
    status_text = "ativado" if user.is_active else "desativado"
    
    return {
        "message": f"Usuário {user.username} foi {status_text}",
        "user": UserResponse(
            id=str(user.id),
            name=user.name,
            email=user.email,
            username=user.username,
            age=user.age,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at
        )
    }


@router.put("/users/{user_id}/role")
async def change_user_role(
    user_id: str,
    new_role: UserRole,
    current_user: User = Depends(require_admin)
):
    """Alterar role do usuário (apenas admin)"""
    # A busca aqui já usava o ID (ObjectId), então está correta
    try:
      user = await User.get(user_id) # Beanie lida com a string para ObjectId
    except Exception:
         raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="ID de usuário inválido"
        )
        
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuário não encontrado"
        )
    
    user.role = new_role
    await user.save()
    
    return {
        "message": f"Role do usuário {user.username} alterado para {new_role}",
        "user": UserResponse(
            id=str(user.id),
            name=user.name,
            email=user.email,
            username=user.username,
            age=user.age,
            role=user.role,
            is_active=user.is_active,
            created_at=user.created_at
        )
    }


# ========== ROTAS PROTEGIDAS DE EXEMPLO ==========

@router.get("/admin-only")
async def admin_only_route(current_user: User = Depends(require_admin)):
    """Rota apenas para administradores"""
    return {
        "message": "Esta é uma rota exclusiva para administradores!",
        "user": current_user.username or current_user.name,
        "role": current_user.role
    }


@router.get("/user-area")
async def user_area(current_user: User = Depends(require_user_or_admin)):
    """Rota para usuários autenticados (user ou admin)"""
    return {
        "message": "Bem-vindo à área do usuário!",
        "user": current_user.username or current_user.name,
        "role": current_user.role
    }


@router.get("/protected")
async def protected_route(current_user: User = Depends(get_current_active_user)):
    """Rota protegida para qualquer usuário autenticado"""
    return {
        "message": "Esta é uma rota protegida!",
        "user": current_user.username or current_user.name,
        "role": current_user.role,
        "access_granted": True
    }
