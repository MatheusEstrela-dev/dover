"""
Queries de Usuários - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from bson import ObjectId
from app.models import User
from ..types.outputs import UserType, PaginatedUsers, PaginationInfo
from ..types.inputs import UserFilter, PaginationInput

@strawberry.type
class UserQueries:
    """Queries relacionadas a usuários"""
    
    @strawberry.field
    async def users(
        self, 
        filter: Optional[UserFilter] = None,
        pagination: Optional[PaginationInput] = None,
    ) -> PaginatedUsers:
        """Lista usuários com filtros e paginação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.email:
                query["email"] = {"$regex": filter.email, "$options": "i"}
            if filter.role:
                query["role"] = filter.role.value
            if filter.is_active is not None:
                query["is_active"] = filter.is_active
        
        # Buscar usuários
        users = await User.find(query).skip(skip).limit(per_page).to_list()
        total = await User.find(query).count()
        
        # Converter para tipos GraphQL
        user_types = [UserType.from_model(user) for user in users]
        
        # Calcular informações de paginação
        total_pages = (total + per_page - 1) // per_page
        pagination_info = PaginationInfo(
            page=page,
            perPage=per_page,
            total=total,
            totalPages=total_pages,
            hasNext=page < total_pages,
            hasPrev=page > 1
        )
        
        return PaginatedUsers(items=user_types, pagination=pagination_info)
    
    @strawberry.field
    async def user(self, id: str) -> Optional[UserType]:
        """Busca um usuário por ID"""
        try:
            user = await User.get(ObjectId(id))
            return UserType.from_model(user) if user else None
        except:
            return None
