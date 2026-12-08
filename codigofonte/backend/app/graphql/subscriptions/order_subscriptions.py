"""
Subscriptions de Pedidos - Sistema Dover ERP
"""

import strawberry
from ..types.outputs import OrderType

@strawberry.type
class OrderSubscriptions:
    """Subscriptions relacionadas a pedidos"""
    
    @strawberry.subscription
    async def order_status_changed(self) -> OrderType:
        """Subscription para mudanças de status de pedidos"""
        # TODO: Implementar com Redis ou WebSockets
        # Por enquanto, retorna um pedido vazio
        # Em uma implementação real, isso seria um generator que emite eventos
        pass
