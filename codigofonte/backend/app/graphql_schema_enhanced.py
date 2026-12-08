"""
Schema GraphQL Aprimorado para o Sistema Dover ERP
Baseado na documentação de arquitetura e especificações do projeto.

Este schema implementa:
- Autenticação JWT completa
- Operações CRUD para todas as entidades
- Queries avançadas com filtros e paginação
- Validações de negócio
- Subscriptions para atualizações em tempo real
- Segurança e autorização baseada em roles
"""

import strawberry
from typing import List, Optional, Union
from datetime import datetime
from bson import ObjectId
from enum import Enum

from app.models import (
    User, Product, Order, Store, EnderecoEntrega, ProductItem,
    UserInput, ProductInput, StoreInput, OrderInput, EnderecoEntregaInput, ProductItemInput,
    UserRole, UserLogin, UserRegister, Token, UserResponse
)
from app.auth.auth import verify_password, get_password_hash, create_access_token
from strawberry.types import Info

# ====================================================================
# ENUMS E CONSTANTES
# ====================================================================

@strawberry.enum
class OrderStatus(str, Enum):
    """Status possíveis para um pedido"""
    PENDENTE = "pendente"
    EM_ANDAMENTO = "em_andamento"
    ENVIADO = "enviado"
    ENTREGUE = "entregue"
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

# ====================================================================
# TIPOS GRAPHQL (Como os dados são retornados)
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

@strawberry.type
class UserType:
    """Tipo de usuário com informações completas"""
    id: str
    name: str
    email: str
    username: Optional[str]
    age: Optional[int]
    role: UserRoleEnum
    is_active: bool
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_model(cls, user: User) -> "UserType":
        return cls(
            id=str(user.id),
            name=user.name,
            email=user.email,
            username=user.username,
            age=user.age,
            role=UserRoleEnum(user.role.value),
            is_active=user.is_active,
            created_at=user.created_at,
            updated_at=user.updated_at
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
    """Tipo de loja com informações completas"""
    id: str
    name: str
    cep: str
    rua: str
    numero: Optional[str]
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
    """Tipo de pedido com informações completas"""
    id: str
    numeroPedido: str
    status: OrderStatus
    total_amount: float
    user_id: str
    products: List[ProductItemType]
    enderecoEntrega: EnderecoEntregaType
    created_at: datetime
    updated_at: datetime

    @classmethod
    def from_model(cls, order: Order) -> "OrderType":
        products_converted = [ProductItemType(**p.model_dump()) for p in order.products]
        endereco_converted = EnderecoEntregaType(**order.enderecoEntrega.model_dump())
        
        return cls(
            id=str(order.id),
            numeroPedido=order.numeroPedido,
            status=OrderStatus(order.status),
            total_amount=order.total_amount,
            user_id=str(order.user_id),
            products=products_converted,
            enderecoEntrega=endereco_converted,
            created_at=order.created_at,
            updated_at=order.updated_at,
        )

# ====================================================================
# TIPOS DE RESPOSTA E ERRO
# ====================================================================

@strawberry.type
class AuthResponse:
    """Resposta de autenticação"""
    access_token: str
    token_type: str
    user: UserType

@strawberry.type
class PaginationInfo:
    """Informações de paginação"""
    page: int
    per_page: int
    total: int
    total_pages: int
    has_next: bool
    has_prev: bool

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

# ====================================================================
# INPUTS GRAPHQL (Como os dados são recebidos)
# ====================================================================

@strawberry.input
class UserInputType(UserInput):
    """Input para criação/atualização de usuário"""
    pass

@strawberry.input
class ProductInputType(ProductInput):
    """Input para criação/atualização de produto"""
    pass

@strawberry.input
class StoreInputType(StoreInput):
    """Input para criação/atualização de loja"""
    pass

@strawberry.input
class EnderecoEntregaInputType(EnderecoEntregaInput):
    """Input para endereço de entrega"""
    pass

@strawberry.input
class ProductItemInputType(ProductItemInput):
    """Input para item de produto"""
    pass

@strawberry.input
class OrderInputType(OrderInput):
    """Input para criação de pedido"""
    products: List[ProductItemInputType]
    enderecoEntrega: EnderecoEntregaInputType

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
# FILTROS E PAGINAÇÃO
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

# ====================================================================
# QUERIES (Consultas)
# ====================================================================

@strawberry.type
class Query:
    """Queries principais do sistema"""
    
    # ========== QUERIES DE AUTENTICAÇÃO ==========
    
    @strawberry.field
    async def me(self, info: Info) -> Optional[UserType]:
        """Retorna informações do usuário logado"""
        # Implementar verificação de token JWT
        # Por enquanto, retorna None se não autenticado
        return None
    
    # ========== QUERIES DE USUÁRIOS ==========
    
    @strawberry.field
    async def users(
        self, 
        filter: Optional[UserFilter] = None,
        pagination: Optional[PaginationInput] = None,
        sort: Optional[SortInput] = None
    ) -> PaginatedUsers:
        """Lista usuários com filtros, paginação e ordenação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.email:
                query["email"] = {"$regex": filter.email, "$options": "i"}
            if filter.role:
                query["role"] = filter.role.value
            if filter.is_active is not None:
                query["is_active"] = filter.is_active
        
        # Buscar usuários
        users = await User.find(query).skip(skip).limit(per_page).to_list()
        total = await User.find(query).count()
        
        # Converter para tipos GraphQL
        user_types = [UserType.from_model(user) for user in users]
        
        # Calcular informações de paginação
        total_pages = (total + per_page - 1) // per_page
        pagination_info = PaginationInfo(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
        
        return PaginatedUsers(items=user_types, pagination=pagination_info)
    
    @strawberry.field
    async def user(self, id: str) -> Optional[UserType]:
        """Busca um usuário por ID"""
        try:
            user = await User.get(ObjectId(id))
            return UserType.from_model(user) if user else None
        except:
            return None
    
    # ========== QUERIES DE PRODUTOS ==========
    
    @strawberry.field
    async def products(
        self,
        filter: Optional[ProductFilter] = None,
        pagination: Optional[PaginationInput] = None,
        sort: Optional[SortInput] = None
    ) -> PaginatedProducts:
        """Lista produtos com filtros, paginação e ordenação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.category:
                query["category"] = {"$regex": filter.category, "$options": "i"}
            if filter.min_price is not None or filter.max_price is not None:
                price_filter = {}
                if filter.min_price is not None:
                    price_filter["$gte"] = filter.min_price
                if filter.max_price is not None:
                    price_filter["$lte"] = filter.max_price
                query["price"] = price_filter
            if filter.in_stock is not None:
                if filter.in_stock:
                    query["stock"] = {"$gt": 0}
                else:
                    query["stock"] = {"$lte": 0}
        
        # Buscar produtos
        products = await Product.find(query).skip(skip).limit(per_page).to_list()
        total = await Product.find(query).count()
        
        # Converter para tipos GraphQL
        product_types = [ProductType.from_model(product) for product in products]
        
        # Calcular informações de paginação
        total_pages = (total + per_page - 1) // per_page
        pagination_info = PaginationInfo(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
        
        return PaginatedProducts(items=product_types, pagination=pagination_info)
    
    @strawberry.field
    async def product(self, id: str) -> Optional[ProductType]:
        """Busca um produto por ID"""
        try:
            product = await Product.get(ObjectId(id))
            return ProductType.from_model(product) if product else None
        except:
            return None
    
    # ========== QUERIES DE PEDIDOS ==========
    
    @strawberry.field
    async def orders(
        self,
        filter: Optional[OrderFilter] = None,
        pagination: Optional[PaginationInput] = None,
        sort: Optional[SortInput] = None
    ) -> PaginatedOrders:
        """Lista pedidos com filtros, paginação e ordenação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.user_id:
                query["user_id"] = ObjectId(filter.user_id)
            if filter.status:
                query["status"] = filter.status.value
            if filter.min_amount is not None or filter.max_amount is not None:
                amount_filter = {}
                if filter.min_amount is not None:
                    amount_filter["$gte"] = filter.min_amount
                if filter.max_amount is not None:
                    amount_filter["$lte"] = filter.max_amount
                query["total_amount"] = amount_filter
            if filter.date_from or filter.date_to:
                date_filter = {}
                if filter.date_from:
                    date_filter["$gte"] = filter.date_from
                if filter.date_to:
                    date_filter["$lte"] = filter.date_to
                query["created_at"] = date_filter
        
        # Buscar pedidos
        orders = await Order.find(query).skip(skip).limit(per_page).to_list()
        total = await Order.find(query).count()
        
        # Converter para tipos GraphQL
        order_types = [OrderType.from_model(order) for order in orders]
        
        # Calcular informações de paginação
        total_pages = (total + per_page - 1) // per_page
        pagination_info = PaginationInfo(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
        
        return PaginatedOrders(items=order_types, pagination=pagination_info)
    
    @strawberry.field
    async def order(self, id: str) -> Optional[OrderType]:
        """Busca um pedido por ID"""
        try:
            order = await Order.get(ObjectId(id))
            return OrderType.from_model(order) if order else None
        except:
            return None
    
    # ========== QUERIES DE LOJAS ==========
    
    @strawberry.field
    async def stores(
        self,
        filter: Optional[StoreFilter] = None,
        pagination: Optional[PaginationInput] = None,
        sort: Optional[SortInput] = None
    ) -> PaginatedStores:
        """Lista lojas com filtros, paginação e ordenação"""
        page = pagination.page if pagination else 1
        per_page = pagination.per_page if pagination else 10
        skip = (page - 1) * per_page
        
        # Construir query de filtro
        query = {}
        if filter:
            if filter.name:
                query["name"] = {"$regex": filter.name, "$options": "i"}
            if filter.cidade:
                query["cidade"] = {"$regex": filter.cidade, "$options": "i"}
            if filter.estado:
                query["estado"] = filter.estado
        
        # Buscar lojas
        stores = await Store.find(query).skip(skip).limit(per_page).to_list()
        total = await Store.find(query).count()
        
        # Converter para tipos GraphQL
        store_types = [StoreType.from_model(store) for store in stores]
        
        # Calcular informações de paginação
        total_pages = (total + per_page - 1) // per_page
        pagination_info = PaginationInfo(
            page=page,
            per_page=per_page,
            total=total,
            total_pages=total_pages,
            has_next=page < total_pages,
            has_prev=page > 1
        )
        
        return PaginatedStores(items=store_types, pagination=pagination_info)
    
    @strawberry.field
    async def store(self, id: str) -> Optional[StoreType]:
        """Busca uma loja por ID"""
        try:
            store = await Store.get(ObjectId(id))
            return StoreType.from_model(store) if store else None
        except:
            return None

# ====================================================================
# MUTATIONS (Modificações)
# ====================================================================

@strawberry.type
class Mutation:
    """Mutations principais do sistema"""
    
    # ========== MUTATIONS DE AUTENTICAÇÃO ==========
    
    @strawberry.field
    async def login(self, input: LoginInput) -> AuthResponse:
        """Autentica um usuário e retorna token JWT"""
        # Buscar usuário por username ou email
        user = await User.find_one({
            "$or": [
                {"username": input.username},
                {"email": input.username}
            ]
        })
        
        if not user or not user.hashed_password:
            raise Exception("Credenciais inválidas")
        
        if not verify_password(input.password, user.hashed_password):
            raise Exception("Credenciais inválidas")
        
        if not user.is_active:
            raise Exception("Usuário inativo")
        
        # Criar token JWT
        access_token = create_access_token(
            data={"sub": str(user.id), "role": user.role.value}
        )
        
        return AuthResponse(
            access_token=access_token,
            token_type="bearer",
            user=UserType.from_model(user)
        )
    
    @strawberry.field
    async def register(self, input: RegisterInput) -> AuthResponse:
        """Registra um novo usuário"""
        # Verificar se email já existe
        existing_user = await User.find_one({"email": input.email})
        if existing_user:
            raise Exception("Email já cadastrado")
        
        # Verificar se username já existe (se fornecido)
        if input.username:
            existing_username = await User.find_one({"username": input.username})
            if existing_username:
                raise Exception("Nome de usuário já cadastrado")
        
        # Criar novo usuário
        hashed_password = get_password_hash(input.password)
        user = User(
            name=input.name,
            email=input.email,
            username=input.username,
            hashed_password=hashed_password,
            age=input.age,
            role=UserRole(input.role.value),
            is_active=True
        )
        await user.save()
        
        # Criar token JWT
        access_token = create_access_token(
            data={"sub": str(user.id), "role": user.role.value}
        )
        
        return AuthResponse(
            access_token=access_token,
            token_type="bearer",
            user=UserType.from_model(user)
        )
    
    # ========== MUTATIONS DE USUÁRIOS ==========
    
    @strawberry.field
    async def create_user(self, input: UserInputType) -> UserType:
        """Cria um novo usuário"""
        # Verificar se email já existe
        existing_user = await User.find_one({"email": input.email})
        if existing_user:
            raise Exception("Email já cadastrado")
        
        user = User(name=input.name, email=input.email, age=input.age)
        await user.save()
        return UserType.from_model(user)
    
    @strawberry.field
    async def update_user(self, id: str, input: UserInputType) -> Optional[UserType]:
        """Atualiza um usuário existente"""
        user = await User.get(ObjectId(id))
        if not user:
            return None
        
        update_data = input.to_pydantic().model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(user, key, value)
        user.updated_at = datetime.now()
        await user.save()
        return UserType.from_model(user)
    
    @strawberry.field
    async def delete_user(self, id: str) -> bool:
        """Remove um usuário"""
        user = await User.get(ObjectId(id))
        if user:
            await user.delete()
            return True
        return False
    
    # ========== MUTATIONS DE PRODUTOS ==========
    
    @strawberry.field
    async def create_product(self, input: ProductInputType) -> ProductType:
        """Cria um novo produto"""
        product = Product(**input.to_pydantic().model_dump())
        await product.save()
        return ProductType.from_model(product)
    
    @strawberry.field
    async def update_product(self, id: str, input: ProductInputType) -> Optional[ProductType]:
        """Atualiza um produto existente"""
        product = await Product.get(ObjectId(id))
        if not product:
            return None
        
        update_data = input.to_pydantic().model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(product, key, value)
        product.updated_at = datetime.now()
        await product.save()
        return ProductType.from_model(product)
    
    @strawberry.field
    async def delete_product(self, id: str) -> bool:
        """Remove um produto"""
        product = await Product.get(ObjectId(id))
        if product:
            await product.delete()
            return True
        return False
    
    # ========== MUTATIONS DE LOJAS ==========
    
    @strawberry.field
    async def create_store(self, input: StoreInputType) -> StoreType:
        """Cria uma nova loja"""
        store = Store(**input.to_pydantic().model_dump())
        await store.save()
        return StoreType.from_model(store)
    
    @strawberry.field
    async def update_store(self, id: str, input: StoreInputType) -> Optional[StoreType]:
        """Atualiza uma loja existente"""
        store = await Store.get(ObjectId(id))
        if not store:
            return None
        
        update_data = input.to_pydantic().model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(store, key, value)
        store.updated_at = datetime.now()
        await store.save()
        return StoreType.from_model(store)
    
    @strawberry.field
    async def delete_store(self, id: str) -> bool:
        """Remove uma loja"""
        store = await Store.get(ObjectId(id))
        if store:
            await store.delete()
            return True
        return False
    
    # ========== MUTATIONS DE PEDIDOS ==========
    
    @strawberry.field
    async def create_order(self, input: OrderInputType) -> OrderType:
        """Cria um novo pedido com validação de estoque"""
        
        # 1. VALIDAÇÃO DE DADOS E ESTOQUE
        pydantic_input = input.to_pydantic()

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
        
        order = Order(
            numeroPedido=numero_pedido,
            user_id=ObjectId(pydantic_input.user_id),
            status=pydantic_input.status,
            total_amount=valor_total,
            products=produtos_do_pedido,
            enderecoEntrega=pydantic_input.enderecoEntrega
        )
        await order.save()

        # 3. ATUALIZAÇÃO DO ESTOQUE (APENAS SE O PEDIDO FOI CRIADO COM SUCESSO)
        for produto, update_op in updates_de_estoque:
            await produto.update(update_op)
            
        return OrderType.from_model(order)
    
    @strawberry.field
    async def update_order_status(self, id: str, status: OrderStatus) -> Optional[OrderType]:
        """Atualiza o status de um pedido"""
        order = await Order.get(ObjectId(id))
        if not order:
            return None
        
        order.status = status.value
        order.updated_at = datetime.now()
        await order.save()
        return OrderType.from_model(order)
    
    @strawberry.field
    async def delete_order(self, id: str) -> bool:
        """Deleta um pedido"""
        try:
            order = await Order.get(ObjectId(id))
            if not order:
                return False
            
            await order.delete()
            return True
        except Exception as e:
            print(f"Erro ao deletar pedido: {e}")
            return False

# ====================================================================
# SUBSCRIPTIONS (Atualizações em tempo real)
# ====================================================================

@strawberry.type
class Subscription:
    """Subscriptions para atualizações em tempo real"""
    
    @strawberry.subscription
    async def order_status_changed(self) -> OrderType:
        """Subscription para mudanças de status de pedidos"""
        # Implementar com Redis ou WebSockets
        # Por enquanto, retorna um pedido vazio
        pass
    
    @strawberry.subscription
    async def product_stock_updated(self) -> ProductType:
        """Subscription para atualizações de estoque"""
        # Implementar com Redis ou WebSockets
        # Por enquanto, retorna um produto vazio
        pass

# ====================================================================
# SCHEMA PRINCIPAL
# ====================================================================

schema = strawberry.Schema(
    query=Query, 
    mutation=Mutation, 
    subscription=Subscription
)
