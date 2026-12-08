"""
Módulo de autenticação e autorização
"""

from .auth import (
    verify_password,
    get_password_hash,
    authenticate_user,
    create_access_token,
    get_current_user,
    get_current_active_user,
    require_role,
    require_admin,
    require_user_or_admin,
    create_admin_user
)

from app.models import (
    UserRole,
    User,
    Token,
    TokenData,
    UserLogin,
    UserRegister,
    UserResponse
)

from .routes import router as auth_router

__all__ = [
    # Auth functions
    "verify_password",
    "get_password_hash",
    "authenticate_user",
    "create_access_token",
    "get_current_user",
    "get_current_active_user",
    "require_role",
    "require_admin",
    "require_user_or_admin",
    "create_admin_user",
    
    # Models
    "UserRole",
    "User",
    "Token",
    "TokenData",
    "UserLogin",
    "UserRegister",
    "UserResponse",
    
    # Router
    "auth_router"
]
