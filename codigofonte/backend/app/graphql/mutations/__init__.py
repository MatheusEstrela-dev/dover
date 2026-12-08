"""
Mutations GraphQL - Sistema Dover ERP
"""

from .auth_mutations import AuthMutations
from .user_mutations import UserMutations
from .product_mutations import ProductMutations
from .order_mutations import OrderMutations
from .store_mutations import StoreMutations

__all__ = [
    "AuthMutations", "UserMutations", "ProductMutations", 
    "OrderMutations", "StoreMutations"
]
