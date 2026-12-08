from beanie import Document
from pydantic import BaseModel, Field, ConfigDict
from typing import Optional, List, Literal
from datetime import datetime
from bson import ObjectId
from enum import Enum


class UserRole(str, Enum):
    """Tipos de usuário no sistema"""
    ADMIN = "admin"
    USER = "user"


class User(Document):
    """Modelo de usuário com autenticação"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # Campos originais
    name: str = Field(..., description="Nome do usuário")
    email: str = Field(..., description="Email do usuário", unique=True)
    age: Optional[int] = Field(None, description="Idade do usuário")
    
    # Campos de autenticação (opcionais para compatibilidade)
    username: Optional[str] = Field(None, description="Nome de usuário único")
    password: Optional[str] = Field(None, description="Senha (será hash)")
    hashed_password: Optional[str] = Field(None, description="Senha criptografada")
    role: UserRole = Field(default=UserRole.USER, description="Tipo de usuário")
    is_active: bool = Field(default=True, description="Se o usuário está ativo")
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    class Settings:
        name = "users"
        use_state_management = True


class Product(Document):
    """Modelo de produto"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str = Field(..., description="Nome do produto")
    description: Optional[str] = Field(None, description="Descrição do produto")
    price: float = Field(..., description="Preço do produto")
    category: str = Field(..., description="Categoria do produto")
    stock: int = Field(default=0, description="Quantidade em estoque")
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    
    class Settings:
        name = "products"
        use_state_management = True


# Modelos para Pedidos (baseado na coleção 'orders')

class ProductItem(BaseModel):
    """Representa um item de produto dentro de um pedido."""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    produto: str = Field(..., description="Nome do produto")
    preco: float = Field(..., description="Preço do produto no momento da compra")
    quantidade: int = Field(..., description="Quantidade comprada")

class EnderecoEntrega(BaseModel):
    """Estrutura para endereço de entrega"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    rua: str = Field(..., description="Rua e número")
    cidade: str = Field(..., description="Cidade")
    estado: str = Field(..., description="Estado/UF")
    cep: str = Field(..., description="CEP")

class Order(Document):
    """Modelo de pedido, alinhado com a coleção 'orders'."""
    model_config = ConfigDict(arbitrary_types_allowed=True)

    numeroPedido: str = Field(..., description="Número único do pedido, gerado automaticamente")
    user_id: ObjectId = Field(..., description="Referência ao usuário que fez o pedido")
    store_id: Optional[ObjectId] = Field(None, description="Referência à loja responsável pelo pedido")
    products: List[ProductItem] = Field(..., description="Lista de produtos no pedido")
    total_amount: float = Field(..., description="Valor total do pedido")
    status: str = Field(default="pendente", description="Status do pedido (ex: pendente, enviado, concluído)")
    enderecoEntrega: EnderecoEntrega = Field(..., description="Endereço de entrega do pedido")

    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "orders" # Coleção oficial para pedidos
        use_state_management = True

# ==========================================================
# ============ NOVO MODELO PARA LOJAS (STORES) =============
# ==========================================================

class Store(Document):
    """Modelo de Loja"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str = Field(..., description="Nome da loja")
    cep: str = Field(..., description="CEP do endereço")
    rua: str = Field(..., description="Rua e número")
    numero: Optional[str] = Field(None, description="Número do endereço")
    cidade: str = Field(..., description="Cidade")
    estado: str = Field(..., description="Estado/UF")
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "stores" # Nome da coleção no MongoDB
        use_state_management = True

# Modelos para input do GraphQL
class UserInput(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str
    email: str
    age: Optional[int] = None


class ProductInput(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str
    description: Optional[str] = None
    price: float
    category: str
    stock: int = 0

class ProductItemInput(BaseModel):
    """Input para um item de produto em um novo pedido."""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    produto_id: str  # Usaremos o ID do produto para encontrá-lo
    quantidade: int

class EnderecoEntregaInput(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    rua: str
    cidade: str
    estado: str
    cep: str

class OrderInput(BaseModel):
    """Input para criar um novo pedido baseado na coleção 'orders'."""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    user_id: str
    products: List[ProductItemInput]
    enderecoEntrega: EnderecoEntregaInput
    status: str = "pendente"

class StoreInput(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str
    cep: str
    rua: str
    numero: Optional[str] = None
    cidade: str
    estado: str

# ========== MODELOS DE AUTENTICAÇÃO (usando tabela User existente) ==========

class Token(BaseModel):
    """Modelo de token JWT"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    """Dados do token JWT"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    username: Optional[str] = None
    role: Optional[str] = None


class UserLogin(BaseModel):
    """Modelo para login do usuário"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    username: str = Field(..., description="Nome de usuário ou email")
    password: str = Field(..., description="Senha")


class UserRegister(BaseModel):
    """Modelo para registro de usuário"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    name: str = Field(..., min_length=2, max_length=100, description="Nome completo")
    email: str = Field(..., description="Email válido")
    username: Optional[str] = Field(None, min_length=3, max_length=50, description="Nome de usuário (opcional)")
    password: str = Field(..., min_length=6, description="Senha (mínimo 6 caracteres)")
    age: Optional[int] = Field(None, description="Idade")
    role: UserRole = Field(default=UserRole.USER, description="Tipo de usuário")


class UserResponse(BaseModel):
    """Resposta com dados do usuário (sem senha)"""
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    id: str
    name: str
    email: str
    username: Optional[str] = None
    age: Optional[int] = None
    role: UserRole
    is_active: bool
    created_at: datetime