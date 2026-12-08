"""
Queries de Autenticação - Sistema Dover ERP
"""

import strawberry
from typing import Optional
from strawberry.types import Info
from ..types.outputs import UserType

@strawberry.type
class AuthQueries:
    """Queries relacionadas à autenticação"""
    
    @strawberry.field
    async def me(self, info: Info) -> Optional[UserType]:
        """Retorna informações do usuário logado"""
        # TODO: Implementar verificação de token JWT
        # Por enquanto, retorna None se não autenticado
        return None
