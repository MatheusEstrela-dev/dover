"""
Mutations de Pedidos - Sistema Dover ERP
"""

import strawberry
from typing import Optional
from datetime import datetime
from bson import ObjectId
from app.models import User, Product, Order, Store, ProductItem
from ..types.outputs import OrderType
from ..types.inputs import OrderInputType, OrderStatus

@strawberry.type
class OrderMutations:
    """Mutations relacionadas a pedidos"""
    
    @strawberry.field
    async def create_order(self, input: OrderInputType) -> OrderType:
        """Cria um novo pedido com validação de estoque e loja"""

        # 1. VALIDAÇÃO DE DADOS E ESTOQUE
        pydantic_input = input.to_pydantic()

        if not await User.get(ObjectId(pydantic_input.user_id)):
            raise Exception(f"Usuário com ID '{pydantic_input.user_id}' não encontrado.")

        # Validar store_id se fornecido
        store_obj_id = None
        store = None
        if pydantic_input.store_id:
            store_obj_id = ObjectId(pydantic_input.store_id)
            store = await Store.get(store_obj_id)
            if not store:
                raise Exception(f"Loja com ID '{pydantic_input.store_id}' não encontrada.")

        updates_de_estoque = []
        produtos_do_pedido = []
        valor_total = 0.0

        for item_input in pydantic_input.products:
            produto_db = await Product.get(ObjectId(item_input.produto_id))

            if not produto_db:
                raise Exception(f"Produto com ID '{item_input.produto_id}' não encontrado.")

            if produto_db.stock < item_input.quantidade:
                raise Exception(
                    f"Estoque insuficiente para '{produto_db.name}'. "
                    f"Disponível: {produto_db.stock}, Solicitado: {item_input.quantidade}."
                )
            
            # Prepara a atualização de estoque
            nova_quantidade = produto_db.stock - item_input.quantidade
            updates_de_estoque.append(
                (produto_db, {"$set": {"stock": nova_quantidade, "updated_at": datetime.now()}})
            )
            
            # Adiciona ao DTO do pedido
            produtos_do_pedido.append(
                ProductItem(produto=produto_db.name, preco=produto_db.price, quantidade=item_input.quantidade)
            )
            valor_total += produto_db.price * item_input.quantidade

        # 2. CRIAÇÃO DO PEDIDO
        numero_pedido = f"ORD-{datetime.now().strftime('%Y%m%d')}-{datetime.now().microsecond}"

        order = Order(
            numeroPedido=numero_pedido,
            user_id=ObjectId(pydantic_input.user_id),
            store_id=store_obj_id,
            status=pydantic_input.status,
            total_amount=valor_total,
            products=produtos_do_pedido,
            enderecoEntrega=pydantic_input.enderecoEntrega
        )
        await order.save()

        # 3. ATUALIZAÇÃO DO ESTOQUE (APENAS SE O PEDIDO FOI CRIADO COM SUCESSO)
        for produto, update_op in updates_de_estoque:
            await produto.update(update_op)

        return OrderType.from_model(order, store)
    
    @strawberry.field
    async def update_order_status(self, id: str, status: OrderStatus) -> Optional[OrderType]:
        """Atualiza o status de um pedido"""
        order = await Order.get(ObjectId(id))
        if not order:
            return None

        order.status = status.value
        order.updated_at = datetime.now()
        await order.save()

        # Buscar loja se existir
        store = None
        if order.store_id:
            store = await Store.get(order.store_id)

        return OrderType.from_model(order, store)

    @strawberry.field
    async def assign_store_to_order(self, order_id: str, store_id: str) -> Optional[OrderType]:
        """Associa uma loja a um pedido existente"""
        order = await Order.get(ObjectId(order_id))
        if not order:
            raise Exception(f"Pedido com ID '{order_id}' não encontrado.")

        store = await Store.get(ObjectId(store_id))
        if not store:
            raise Exception(f"Loja com ID '{store_id}' não encontrada.")

        order.store_id = ObjectId(store_id)
        order.updated_at = datetime.now()
        await order.save()

        return OrderType.from_model(order, store)
