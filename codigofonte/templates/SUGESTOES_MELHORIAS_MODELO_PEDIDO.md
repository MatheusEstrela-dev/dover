# 🚀 SUGESTÕES DE MELHORIAS PARA SEU MODELO DE PEDIDO

## 📊 ANÁLISE: MODELO ATUAL vs. EXEMPLO REAL

### 🔍 **Diferenças Identificadas:**

| Aspecto                | Modelo Atual               | Seu Exemplo JSON                 | Status              |
| ---------------------- | -------------------------- | -------------------------------- | ------------------- |
| **Número do Pedido**   | ❌ Ausente                 | ✅ `numeroPedido: "PED-2025001"` | 🔴 Faltando         |
| **Campo ID Usuário**   | ✅ `user_id`               | ✅ `idUsuario`                   | 🟡 Nomes diferentes |
| **Estrutura Produtos** | ❌ `list[dict]` genérico   | ✅ Estrutura específica          | 🔴 Precisa melhorar |
| **Endereço Entrega**   | ❌ Ausente                 | ✅ Objeto completo               | 🔴 Faltando         |
| **Campos de Data**     | ✅ `created_at/updated_at` | ✅ `dataPedido`                  | 🟡 Nomes diferentes |

## 🎯 MELHORIAS SUGERIDAS

### 1️⃣ **MODELO APRIMORADO**

```python
from beanie import Document
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from bson import ObjectId

class ItemPedido(BaseModel):
    """Estrutura específica para itens do pedido"""
    nomeProduto: str = Field(..., description="Nome do produto")
    quantidade: int = Field(..., description="Quantidade do produto")
    precoUnitario: float = Field(..., description="Preço unitário")

class EnderecoEntrega(BaseModel):
    """Estrutura para endereço de entrega"""
    rua: str = Field(..., description="Rua e número")
    cidade: str = Field(..., description="Cidade")
    estado: str = Field(..., description="Estado/UF")
    cep: str = Field(..., description="CEP")

class PedidoAprimorado(Document):
    """Modelo de pedido aprimorado baseado no exemplo real"""
    numeroPedido: str = Field(..., description="Número único do pedido", unique=True)
    idUsuario: str = Field(..., description="ID do usuário")
    dataPedido: datetime = Field(default_factory=datetime.now, description="Data do pedido")
    status: str = Field(default="Pendente", description="Status do pedido")
    itens: List[ItemPedido] = Field(default_factory=list, description="Lista de itens")
    valorTotal: float = Field(..., description="Valor total do pedido")
    enderecoEntrega: EnderecoEntrega = Field(..., description="Endereço de entrega")

    # Campos para auditoria
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

    class Settings:
        name = "pedidos"  # Nome da coleção em português
        use_state_management = True
```

### 2️⃣ **SCHEMA GRAPHQL APRIMORADO**

```python
import strawberry
from typing import List, Optional

@strawberry.type
class ItemPedidoType:
    nomeProduto: str
    quantidade: int
    precoUnitario: float

@strawberry.type
class EnderecoEntregaType:
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.type
class PedidoAprimoradoType:
    id: str
    numeroPedido: str
    idUsuario: str
    dataPedido: datetime
    status: str
    itens: List[ItemPedidoType]
    valorTotal: float
    enderecoEntrega: EnderecoEntregaType
    created_at: datetime
    updated_at: datetime

@strawberry.input
class ItemPedidoInput:
    nomeProduto: str
    quantidade: int
    precoUnitario: float

@strawberry.input
class EnderecoEntregaInput:
    rua: str
    cidade: str
    estado: str
    cep: str

@strawberry.input
class PedidoInput:
    idUsuario: str
    itens: List[ItemPedidoInput]
    enderecoEntrega: EnderecoEntregaInput
    status: str = "Pendente"
```

### 3️⃣ **QUERIES APRIMORADAS**

```graphql
# Query completa com a nova estrutura
query PedidoCompleto {
  pedido(id: "68c572055e56b0b77b452233") {
    id
    numeroPedido
    idUsuario
    dataPedido
    status
    itens {
      nomeProduto
      quantidade
      precoUnitario
    }
    valorTotal
    enderecoEntrega {
      rua
      cidade
      estado
      cep
    }
    created_at
    updated_at
  }
}

# Buscar por número do pedido
query PedidoPorNumero {
  pedidoPorNumero(numeroPedido: "PED-2025001") {
    id
    numeroPedido
    idUsuario
    valorTotal
    status
  }
}

# Buscar pedidos por cidade de entrega
query PedidosPorCidade {
  pedidosPorCidade(cidade: "Belo Horizonte") {
    id
    numeroPedido
    valorTotal
    enderecoEntrega {
      rua
      cidade
      cep
    }
  }
}
```

## 🛠️ IMPLEMENTAÇÃO GRADUAL

### **FASE 1: Manter Compatibilidade**

```python
# Adicione campos opcionais ao modelo atual
class Order(Document):
    # Campos existentes
    user_id: str
    products: list[dict]
    total_amount: float
    status: str
    created_at: datetime
    updated_at: datetime

    # NOVOS CAMPOS OPCIONAIS
    numeroPedido: Optional[str] = None
    enderecoEntrega: Optional[dict] = None

    class Settings:
        name = "orders"
        use_state_management = True
```

### **FASE 2: Migração de Dados**

```python
# Script para migrar dados existentes
async def migrar_pedidos_existentes():
    """Migra pedidos existentes para o novo formato"""
    pedidos = await Order.find_all().to_list()

    for pedido in pedidos:
        if not pedido.numeroPedido:
            # Gerar número único
            pedido.numeroPedido = f"PED-{datetime.now().year}{str(pedido.id)[-6:]}"
            await pedido.save()
```

### **FASE 3: Novo Modelo Completo**

- Implementar o modelo aprimorado
- Atualizar todas as queries
- Testar compatibilidade

## 📈 BENEFÍCIOS DAS MELHORIAS

### ✅ **Estrutura Mais Clara**

- Campos específicos para produtos
- Endereço estruturado
- Numeração legível dos pedidos

### ✅ **Melhor Experiência de Consulta**

- Queries mais intuitivas
- Dados mais organizados
- Facilita relatórios e análises

### ✅ **Compatibilidade com Exemplo Real**

- Alinhado com seus dados existentes
- Facilita integração com outros sistemas
- Mantém consistência

## 🧪 EXEMPLO DE USO APRIMORADO

### **Criar Pedido com Nova Estrutura:**

```graphql
mutation CriarPedidoAprimorado {
  criarPedido(
    input: {
      idUsuario: "65e23c7b2e3f4a5b6c7d8e9f"
      itens: [
        {
          nomeProduto: "Teclado Mecânico HyperX Alloy Origins Core"
          quantidade: 1
          precoUnitario: 599.90
        }
        {
          nomeProduto: "Mouse Gamer Logitech G502 HERO"
          quantidade: 1
          precoUnitario: 349.99
        }
      ]
      enderecoEntrega: {
        rua: "Rua das Flores, 123"
        cidade: "Belo Horizonte"
        estado: "MG"
        cep: "30123-456"
      }
      status: "Processando"
    }
  ) {
    id
    numeroPedido
    valorTotal
    status
  }
}
```

## 🎯 PRÓXIMOS PASSOS RECOMENDADOS

1. **✅ Implementar Fase 1** - Adicionar campos opcionais
2. **✅ Testar Compatibilidade** - Verificar se queries existentes funcionam
3. **✅ Migrar Dados** - Executar script de migração
4. **✅ Implementar Novo Schema** - GraphQL com estrutura aprimorada
5. **✅ Atualizar Documentação** - Queries e exemplos

## 🔧 ARQUIVOS A SEREM MODIFICADOS

- `codigofonte/backend/app/models.py` - Novos modelos
- `codigofonte/backend/app/graphql_schema.py` - Schema atualizado
- `codigofonte/backend/app/queries_examples.graphql` - Novas queries
- Documentação atualizada

---

**💡 DICA**: Implemente as melhorias gradualmente para manter a aplicação funcionando durante a transição!
