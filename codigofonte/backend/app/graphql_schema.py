import strawberry
from typing import List, Optional
from datetime import datetime
from app.models import (
    User, Product, Order, Store, EnderecoEntrega, ProductItem,
    UserInput, ProductInput, StoreInput, OrderInput, EnderecoEntregaInput, ProductItemInput
)
from strawberry.types import Info
from bson import ObjectId

# ====================================================================
# Tipos GraphQL (Como os dados são retornados)
# ====================================================================

@strawberry.type
class EnderecoEntregaType:
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.type
class ProductItemType:
    """Representa um item de produto dentro de um pedido."""
    produto: str
    preco: float
    quantidade: int

@strawberry.type
class UserType:
    id: str
    name: str
    email: str
    age: Optional[int]
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_model(cls, user: User) -> "UserType":
        return cls(
            id=str(user.id),
            name=user.name,
            email=user.email,
            age=user.age,
            created_at=user.created_at,
            updated_at=user.updated_at
        )

@strawberry.type
class ProductType:
    id: str
    name: str
    description: Optional[str]
    price: float
    category: str
    stock: int
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_model(cls, product: Product) -> "ProductType":
        return cls(
            id=str(product.id),
            name=product.name,
            description=product.description,
            price=product.price,
            category=product.category,
            stock=product.stock,
            created_at=product.created_at,
            updated_at=product.updated_at
        )

@strawberry.type
class StoreType:
    id: str
    name: str
    cep: str
    rua: str
    numero: str
    cidade: str
    estado: str
    created_at: datetime
    updated_at: datetime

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
            created_at=store.created_at,
            updated_at=store.updated_at
        )

@strawberry.type
class OrderType:
    """Representa a estrutura de um pedido, baseada na coleção 'orders'."""
    id: str
    numeroPedido: str
    status: str
    totalAmount: float
    userId: str
    products: List[ProductItemType]
    enderecoEntrega: EnderecoEntregaType
    createdAt: datetime
    updatedAt: datetime

    @classmethod
    def from_model(cls, order: Order) -> "OrderType":
        products_converted = [ProductItemType(**p.model_dump()) for p in order.products]
        endereco_converted = EnderecoEntregaType(**order.enderecoEntrega.model_dump())
        
        return cls(
            id=str(order.id),
            numeroPedido=order.numeroPedido,
            status=order.status,
            totalAmount=order.total_amount,
            userId=str(order.user_id),
            products=products_converted,
            enderecoEntrega=endereco_converted,
            createdAt=order.created_at,
            updatedAt=order.updated_at,
        )

# ====================================================================
# Inputs GraphQL (Como os dados são recebidos)
# ====================================================================

@strawberry.input
class UserInputType:
    name: str
    email: str
    age: Optional[int] = None

@strawberry.input
class ProductInputType:
    name: str
    description: Optional[str] = None
    price: float
    category: str
    stock: int = 0

@strawberry.input
class StoreInputType:
    name: str
    cep: str
    rua: str
    numero: Optional[str] = None
    cidade: str
    estado: str

@strawberry.input
class EnderecoEntregaInputType:
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.input
class ProductItemInputType:
    produtoId: str
    quantidade: int

@strawberry.input
class OrderInputType:
    userId: str
    products: List[ProductItemInputType]
    enderecoEntrega: EnderecoEntregaInputType
    status: str = "pendente"


# ====================================================================
# Queries (Consultas)
# ====================================================================

@strawberry.type
class Query:
    @strawberry.field
    async def users(self) -> List[UserType]:
        users = await User.find_all().to_list()
        return [UserType.from_model(user) for user in users]

    @strawberry.field
    async def products(self) -> List[ProductType]:
        products = await Product.find_all().to_list()
        return [ProductType.from_model(product) for product in products]

    @strawberry.field
    async def stores(self) -> List[StoreType]:
        stores_list = await Store.find_all().to_list()
        return [StoreType.from_model(store) for store in stores_list]

    @strawberry.field
    async def orders(self) -> List[OrderType]:
        try:
            orders = await Order.find_all().to_list()
            return [OrderType.from_model(order) for order in orders]
        except Exception as e:
            print(f"Erro ao buscar pedidos: {e}")
            return []

# ====================================================================
# Mutations (Modificações)
# ====================================================================

@strawberry.type
class Mutation:
    
    # --- Mutations de Utilizador ---
    @strawberry.field
    async def create_user(self, input: UserInputType) -> UserType:
        user = User(name=input.name, email=input.email, age=input.age)
        await user.save()
        return UserType.from_model(user)

    @strawberry.field
    async def update_user(self, id: str, input: UserInputType) -> Optional[UserType]:
        user = await User.get(ObjectId(id))
        if user:
            update_data = {
                "name": input.name,
                "email": input.email,
                "age": input.age,
                "updated_at": datetime.now()
            }
            for key, value in update_data.items():
                setattr(user, key, value)
            user.updated_at = datetime.now()
            await user.save()
            return UserType.from_model(user)
        return None

    @strawberry.field
    async def delete_user(self, id: str) -> bool:
        user = await User.get(ObjectId(id))
        if user:
            await user.delete()
            return True
        return False

    # --- Mutations de Produto ---
    @strawberry.field
    async def create_product(self, input: ProductInputType) -> ProductType:
        product = Product(
            name=input.name,
            description=input.description,
            price=input.price,
            category=input.category,
            stock=input.stock
        )
        await product.save()
        return ProductType.from_model(product)
        
    @strawberry.field
    async def update_product(self, id: str, input: ProductInputType) -> Optional[ProductType]:
        product = await Product.get(ObjectId(id))
        if product:
            update_data = {
                "name": input.name,
                "description": input.description,
                "price": input.price,
                "category": input.category,
                "stock": input.stock,
                "updated_at": datetime.now()
            }
            for key, value in update_data.items():
                setattr(product, key, value)
            product.updated_at = datetime.now()
            await product.save()
            return ProductType.from_model(product)
        return None

    @strawberry.field
    async def delete_product(self, id: str) -> bool:
        product = await Product.get(ObjectId(id))
        if product:
            await product.delete()
            return True
        return False

    # --- Mutations de Loja ---
    @strawberry.field
    async def create_store(self, input: StoreInputType) -> StoreType:
        store = Store(
            name=input.name,
            cep=input.cep,
            rua=input.rua,
            numero=input.numero,
            cidade=input.cidade,
            estado=input.estado
        )
        await store.save()
        return StoreType.from_model(store)

    @strawberry.field
    async def update_store(self, id: str, input: StoreInputType) -> Optional[StoreType]:
        store = await Store.get(ObjectId(id))
        if store:
            update_data = {
                "name": input.name,
                "cep": input.cep,
                "rua": input.rua,
                "numero": input.numero,
                "cidade": input.cidade,
                "estado": input.estado,
                "updated_at": datetime.now()
            }
            for key, value in update_data.items():
                setattr(store, key, value)
            store.updated_at = datetime.now()
            await store.save()
            return StoreType.from_model(store)
        return None

    @strawberry.field
    async def delete_store(self, id: str) -> bool:
        store = await Store.get(ObjectId(id))
        if store:
            await store.delete()
            return True
        return False
        
    # --- Mutations de Pedido (Completa) ---
    @strawberry.field
    async def create_order(self, input: OrderInputType) -> OrderType:
        """Cria um novo pedido com base na coleção 'orders', com validação de estoque."""
        
        # 1. VALIDAÇÃO DE DADOS E ESTOQUE
        # Converter input GraphQL para Pydantic manualmente
        from app.models import OrderInput, ProductItemInput, EnderecoEntregaInput, EnderecoEntrega
        
        pydantic_input = OrderInput(
            user_id=input.userId,
            products=[ProductItemInput(produto_id=p.produtoId, quantidade=p.quantidade) for p in input.products],
            enderecoEntrega=EnderecoEntregaInput(
                rua=input.enderecoEntrega.rua,
                cidade=input.enderecoEntrega.cidade,
                estado=input.enderecoEntrega.estado,
                cep=input.enderecoEntrega.cep
            ),
            status=input.status
        )

        if not await User.get(ObjectId(pydantic_input.user_id)):
            raise Exception(f"Usuário com ID '{pydantic_input.user_id}' não encontrado.")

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
        
        # Criar pedido sem validação Pydantic
        order_data = {
            "numeroPedido": numero_pedido,
            "user_id": ObjectId(pydantic_input.user_id),
            "status": pydantic_input.status,
            "total_amount": valor_total,
            "products": [p.model_dump() for p in produtos_do_pedido],
            "enderecoEntrega": pydantic_input.enderecoEntrega.model_dump(),
            "created_at": datetime.now(),
            "updated_at": datetime.now()
        }
        print(f"Salvando pedido: {order_data}")
        
        # Usar insert_one diretamente
        from app.database import get_database
        db = await get_database()
        result = await db.orders.insert_one(order_data)
        print(f"Pedido salvo com ID: {result.inserted_id}")
        
        # Criar objeto Order para retorno
        order = Order(**order_data)
        order.id = result.inserted_id

        # 3. ATUALIZAÇÃO DO ESTOQUE (APENAS SE O PEDIDO FOI CRIADO COM SUCESSO)
        for produto, update_op in updates_de_estoque:
            await produto.update(update_op)
            
        return OrderType.from_model(order)

# ====================================================================
# Schema Principal
# ====================================================================
schema = strawberry.Schema(query=Query, mutation=Mutation)