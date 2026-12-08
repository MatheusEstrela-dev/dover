"""
Queries de Lojas - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from bson import ObjectId
from app.models import Store
from ..types.outputs import StoreType, PaginatedStores, PaginationInfo
from ..types.inputs import StoreFilter, PaginationInput

@strawberry.type
class StoreQueries:
    """Queries relacionadas a lojas"""
    
    @strawberry.field
    async def stores(
        self,
        filter: Optional[StoreFilter] = None,
        pagination: Optional[PaginationInput] = None,
    ) -> PaginatedStores:
        """Lista lojas com filtros e paginação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.cidade:
                query["cidade"] = {"$regex": filter.cidade, "$options": "i"}
            if filter.estado:
                query["estado"] = filter.estado
        
        # Buscar lojas
        stores = await Store.find(query).skip(skip).limit(per_page).to_list()
        total = await Store.find(query).count()
        
        # Converter para tipos GraphQL
        store_types = [StoreType.from_model(store) for store in stores]
        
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
        
        return PaginatedStores(items=store_types, pagination=pagination_info)
    
    @strawberry.field
    async def store(self, id: str) -> Optional[StoreType]:
        """Busca uma loja por ID"""
        try:
            store = await Store.get(ObjectId(id))
            return StoreType.from_model(store) if store else None
        except:
            return None
