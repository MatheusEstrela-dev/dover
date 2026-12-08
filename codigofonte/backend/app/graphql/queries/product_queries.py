"""
Queries de Produtos - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from bson import ObjectId
from app.models import Product
# Importações corrigidas para usar o módulo 'types'
from ..types import (
    ProductType, 
    PaginatedProducts, 
    PaginationInfo,
    ProductFilter, 
    PaginationInput,
    SortInput # Adicionado caso você implemente ordenação
)

@strawberry.type
class ProductQueries:
    """Queries relacionadas a produtos"""
    
    @strawberry.field
    async def products(
        self,
        filter: Optional[ProductFilter] = None,
        pagination: Optional[PaginationInput] = None,
        sort: Optional[SortInput] = None # Adicionado
    ) -> PaginatedProducts:
        """Lista produtos com filtros, paginação e ordenação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.category:
                query["category"] = {"$regex": filter.category, "$options": "i"}
            if filter.min_price is not None or filter.max_price is not None:
                price_filter = {}
                if filter.min_price is not None:
                    price_filter["$gte"] = filter.min_price
                if filter.max_price is not None:
                    price_filter["$lte"] = filter.max_price
                query["price"] = price_filter
            if filter.in_stock is not None:
                if filter.in_stock:
                    query["stock"] = {"$gt": 0}
                else:
                    query["stock"] = {"$lte": 0}
        
        # Lógica de busca
        find_query = Product.find(query)
        
        # Aplicar ordenação (se existir)
        if sort:
            sort_order = 1 if sort.order == "asc" else -1
            find_query = find_query.sort((sort.field, sort_order))

        # Buscar produtos com paginação
        products = await find_query.skip(skip).limit(per_page).to_list()
        total = await Product.find(query).count()
        
        # Converter para tipos GraphQL
        product_types = [ProductType.from_model(product) for product in products]
        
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
        
        return PaginatedProducts(items=product_types, pagination=pagination_info)
    
    @strawberry.field
    async def product(self, id: str) -> Optional[ProductType]:
        """Busca um produto por ID"""
        try:
            product = await Product.get(ObjectId(id))
            return ProductType.from_model(product) if product else None
        except:
            return None
