"""
Tipos de Output GraphQL - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from datetime import datetime
from app.models import User, Product, Order, Store, EnderecoEntrega, ProductItem
from .enums import OrderStatus, UserRoleEnum

# ====================================================================
# TIPOS BÁSICOS
# ====================================================================

@strawberry.type
class EnderecoEntregaType:
    """Tipo para endereço de entrega"""
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.type
class ProductItemType:
    """Representa um item de produto dentro de um pedido"""
    produto: str
    preco: float
    quantidade: int

# ====================================================================
# TIPOS DE ENTIDADES
# ====================================================================

@strawberry.type
class UserType:
    """Tipo de usuário com informações completas"""
    id: str
    name: str
    email: str
    username: Optional[str]
    age: Optional[int]
    role: UserRoleEnum
    isActive: bool
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, user: User) -> "UserType":
        return cls(
            id=str(user.id),
            name=user.name,
            email=user.email,
            username=user.username,
            age=user.age,
            role=UserRoleEnum(user.role.value),
            isActive=user.is_active,
            createdAt=user.created_at,
            updatedAt=user.updated_at
        )

@strawberry.type
class ProductType:
    """Tipo de produto com informações completas"""
    id: str
    name: str
    description: Optional[str]
    price: float
    category: str
    stock: int
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, product: Product) -> "ProductType":
        return cls(
            id=str(product.id),
            name=product.name,
            description=product.description,
            price=product.price,
            category=product.category,
            stock=product.stock,
            createdAt=product.created_at,
            updatedAt=product.updated_at
        )

@strawberry.type
class StoreType:
    """Tipo de loja com informações completas"""
    id: str
    name: str
    cep: str
    rua: str
    numero: Optional[str]
    cidade: str
    estado: str
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, store: Store) -> "StoreType":
        return cls(
            id=str(store.id),
            name=store.name,
            cep=store.cep,
            rua=store.rua,
            numero=store.numero,
            cidade=store.cidade,
            estado=store.estado,
            createdAt=store.created_at,
            updatedAt=store.updated_at
        )

@strawberry.type
class OrderType:
    """Tipo de pedido com informações completas"""
    id: str
    numeroPedido: str
    status: OrderStatus
    totalAmount: float
    userId: str
    storeId: Optional[str]
    products: List[ProductItemType]
    enderecoEntrega: EnderecoEntregaType
    createdAt: datetime
    updatedAt: datetime
    store: Optional["StoreType"] = None

    @classmethod
    def from_model(cls, order: Order, store: Optional[Store] = None) -> "OrderType":
        products_converted = [ProductItemType(**p.model_dump()) for p in order.products]
        endereco_converted = EnderecoEntregaType(**order.enderecoEntrega.model_dump())

        return cls(
            id=str(order.id),
            numeroPedido=order.numeroPedido,
            status=OrderStatus(order.status),
            totalAmount=order.total_amount,
            userId=str(order.user_id),
            storeId=str(order.store_id) if order.store_id else None,
            products=products_converted,
            enderecoEntrega=endereco_converted,
            createdAt=order.created_at,
            updatedAt=order.updated_at,
            store=StoreType.from_model(store) if store else None
        )

# ====================================================================
# TIPOS DE RESPOSTA E PAGINAÇÃO
# ====================================================================

@strawberry.type
class AuthResponse:
    """Resposta de autenticação"""
    # GARANTIR QUE ESTÁ EM CAMELCASE
    accessToken: str # Deve ser camelCase
    tokenType: str   # Deve ser camelCase
    user: UserType

@strawberry.type
class PaginationInfo:
    """Informações de paginação"""
    page: int
    perPage: int
    total: int
    totalPages: int
    hasNext: bool
    hasPrev: bool

@strawberry.type
class PaginatedUsers:
    """Lista paginada de usuários"""
    items: List[UserType]
    pagination: PaginationInfo

@strawberry.type
class PaginatedProducts:
    """Lista paginada de produtos"""
    items: List[ProductType]
    pagination: PaginationInfo

@strawberry.type
class PaginatedOrders:
    """Lista paginada de pedidos"""
    items: List[OrderType]
    pagination: PaginationInfo

@strawberry.type
class PaginatedStores:
    """Lista paginada de lojas"""
    items: List[StoreType]
    pagination: PaginationInfo

