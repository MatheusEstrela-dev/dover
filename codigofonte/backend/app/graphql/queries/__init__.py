"""
Queries GraphQL - Sistema Dover ERP
"""

from .user_queries import UserQueries
from .product_queries import ProductQueries
from .order_queries import OrderQueries
from .store_queries import StoreQueries
from .auth_queries import AuthQueries

__all__ = [
    "UserQueries", "ProductQueries", "OrderQueries", 
    "StoreQueries", "AuthQueries"
]
