"""
Schema Principal GraphQL - Sistema Dover ERP
Combina todos os módulos em um schema unificado
"""

import strawberry
# Estes imports assumem que você criou arquivos para cada módulo
from .queries import UserQueries, ProductQueries, OrderQueries, StoreQueries, AuthQueries
from .mutations import UserMutations, ProductMutations, OrderMutations, StoreMutations, AuthMutations
from .subscriptions import OrderSubscriptions, ProductSubscriptions

# ====================================================================
# QUERIES COMBINADAS
# ====================================================================

@strawberry.type
class Query(
    UserQueries,
    ProductQueries,
    OrderQueries,
    StoreQueries,
    AuthQueries
):
    """Queries principais do sistema"""
    pass

# ====================================================================
# MUTATIONS COMBINADAS
# ====================================================================

@strawberry.type
class Mutation(
    UserMutations,
    ProductMutations,
    OrderMutations,
    StoreMutations,
    AuthMutations
):
    """Mutations principais do sistema"""
    pass

# ====================================================================
# SUBSCRIPTIONS COMBINADAS
# ====================================================================

@strawberry.type
class Subscription(
    OrderSubscriptions,
    ProductSubscriptions
):
    """Subscriptions principais do sistema"""
    pass

# ====================================================================
# SCHEMA PRINCIPAL
# ====================================================================

schema = strawberry.Schema(
    query=Query, 
    mutation=Mutation, 
    subscription=Subscription
)