"""
Tipos de Input GraphQL - Sistema Dover ERP
"""

import strawberry
from typing import List, Optional
from datetime import datetime
from .enums import UserRoleEnum, OrderStatus, SortOrder

# ====================================================================
# INPUTS BÁSICOS
# ====================================================================

@strawberry.input
class UserInputType:
    """Input para criação/atualização de usuário"""
    name: str
    email: str
    age: Optional[int] = None
    is_active: Optional[bool] = None

@strawberry.input
class ProductInputType:
    """Input para criação/atualização de produto"""
    name: str
    description: Optional[str] = None
    price: float
    category: str
    stock: int = 0

@strawberry.input
class StoreInputType:
    """Input para criação/atualização de loja"""
    name: str
    cep: str
    rua: str
    numero: Optional[str] = None
    cidade: str
    estado: str

@strawberry.input
class EnderecoEntregaInputType:
    """Input para endereço de entrega"""
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.input
class ProductItemInputType:
    """Input para item de produto"""
    produto_id: str
    quantidade: int

@strawberry.input
class OrderInputType:
    """Input para criação de pedido"""
    user_id: str
    store_id: Optional[str] = None
    products: List[ProductItemInputType]
    enderecoEntrega: EnderecoEntregaInputType
    status: str = "pendente"

# ====================================================================
# INPUTS DE AUTENTICAÇÃO
# ====================================================================

@strawberry.input
class LoginInput:
    """Input para login"""
    username: str
    password: str

@strawberry.input
class RegisterInput:
    """Input para registro de usuário"""
    name: str
    email: str
    username: Optional[str] = None
    password: str
    age: Optional[int] = None
    role: UserRoleEnum = UserRoleEnum.USER

# ====================================================================
# INPUTS DE FILTROS
# ====================================================================

@strawberry.input
class UserFilter:
    """Filtros para busca de usuários"""
    name: Optional[str] = None
    email: Optional[str] = None
    role: Optional[UserRoleEnum] = None
    is_active: Optional[bool] = None

@strawberry.input
class ProductFilter:
    """Filtros para busca de produtos"""
    name: Optional[str] = None
    category: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    in_stock: Optional[bool] = None

@strawberry.input
class OrderFilter:
    """Filtros para busca de pedidos"""
    user_id: Optional[str] = None
    store_id: Optional[str] = None
    status: Optional[OrderStatus] = None
    min_amount: Optional[float] = None
    max_amount: Optional[float] = None
    date_from: Optional[datetime] = None
    date_to: Optional[datetime] = None

@strawberry.input
class StoreFilter:
    """Filtros para busca de lojas"""
    name: Optional[str] = None
    cidade: Optional[str] = None
    estado: Optional[str] = None

# ====================================================================
# INPUTS DE PAGINAÇÃO E ORDENAÇÃO
# ====================================================================

@strawberry.input
class PaginationInput:
    """Input para paginação"""
    page: int = 1
    per_page: int = 10

@strawberry.input
class SortInput:
    """Input para ordenação"""
    field: str
    order: SortOrder = SortOrder.ASC
