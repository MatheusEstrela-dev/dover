"""
Queries de Pedidos - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from bson import ObjectId
from app.models import Order, Store
from ..types.outputs import OrderType, PaginatedOrders, PaginationInfo
from ..types.inputs import OrderFilter, PaginationInput

@strawberry.type
class OrderQueries:
    """Queries relacionadas a pedidos"""
    
    @strawberry.field
    async def orders(
        self,
        filter: Optional[OrderFilter] = None,
        pagination: Optional[PaginationInput] = None,
    ) -> PaginatedOrders:
        """Lista pedidos com filtros e paginação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.user_id:
                query["user_id"] = ObjectId(filter.user_id)
            if filter.store_id:
                query["store_id"] = ObjectId(filter.store_id)
            if filter.status:
                query["status"] = filter.status.value
            if filter.min_amount is not None or filter.max_amount is not None:
                amount_filter = {}
                if filter.min_amount is not None:
                    amount_filter["$gte"] = filter.min_amount
                if filter.max_amount is not None:
                    amount_filter["$lte"] = filter.max_amount
                query["total_amount"] = amount_filter
            if filter.date_from or filter.date_to:
                date_filter = {}
                if filter.date_from:
                    date_filter["$gte"] = filter.date_from
                if filter.date_to:
                    date_filter["$lte"] = filter.date_to
                query["created_at"] = date_filter

        # Buscar pedidos
        orders = await Order.find(query).skip(skip).limit(per_page).to_list()
        total = await Order.find(query).count()

        # Buscar lojas associadas para cada pedido
        order_types = []
        for order in orders:
            store = None
            if order.store_id:
                store = await Store.get(order.store_id)
            order_types.append(OrderType.from_model(order, store))
        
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
        
        return PaginatedOrders(items=order_types, pagination=pagination_info)
    
    @strawberry.field
    async def order(self, id: str) -> Optional[OrderType]:
        """Busca um pedido por ID com informações da loja associada"""
        try:
            order = await Order.get(ObjectId(id))
            if not order:
                return None

            store = None
            if order.store_id:
                store = await Store.get(order.store_id)

            return OrderType.from_model(order, store)
        except:
            return None
