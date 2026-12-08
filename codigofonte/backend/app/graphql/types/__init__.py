"""
Tipos GraphQL - Sistema Dover ERP
"""

from .enums import OrderStatus, UserRoleEnum, SortOrder
from .inputs import (
    UserInputType, ProductInputType, StoreInputType, OrderInputType,
    EnderecoEntregaInputType, ProductItemInputType, LoginInput, RegisterInput,
    UserFilter, ProductFilter, OrderFilter, StoreFilter, PaginationInput, SortInput
)
from .outputs import (
    UserType, ProductType, StoreType, OrderType, EnderecoEntregaType, ProductItemType,
    AuthResponse, PaginationInfo, PaginatedUsers, PaginatedProducts, 
    PaginatedOrders, PaginatedStores
)

__all__ = [
    # Enums
    "OrderStatus", "UserRoleEnum", "SortOrder",
    
    # Inputs
    "UserInputType", "ProductInputType", "StoreInputType", "OrderInputType",
    "EnderecoEntregaInputType", "ProductItemInputType", "LoginInput", "RegisterInput",
    "UserFilter", "ProductFilter", "OrderFilter", "StoreFilter", "PaginationInput", "SortInput",
    
    # Outputs
    "UserType", "ProductType", "StoreType", "OrderType", "EnderecoEntregaType", "ProductItemType",
    "AuthResponse", "PaginationInfo", "PaginatedUsers", "PaginatedProducts", 
    "PaginatedOrders", "PaginatedStores"
]
