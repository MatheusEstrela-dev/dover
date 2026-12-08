"""
Enums GraphQL - Sistema Dover ERP
"""

import strawberry
from enum import Enum

@strawberry.enum
class OrderStatus(str, Enum):
    """Status possíveis para um pedido"""
    PENDENTE = "pendente"
    EM_ANDAMENTO = "em_andamento"
    ENVIADO = "enviado"
    ENTREGUE = "entregue"
    CONCLUIDO = "concluído"  # com acento
    CANCELADO = "cancelado"

@strawberry.enum
class UserRoleEnum(str, Enum):
    """Roles de usuário no sistema"""
    ADMIN = "admin"
    USER = "user"

@strawberry.enum
class SortOrder(str, Enum):
    """Ordem de classificação"""
    ASC = "asc"
    DESC = "desc"
