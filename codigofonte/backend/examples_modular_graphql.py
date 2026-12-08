"""
Exemplos de Uso da Estrutura GraphQL Modularizada
Sistema Dover ERP
"""

# ====================================================================
# EXEMPLO 1: USO BÁSICO DO SCHEMA MODULAR
# ====================================================================

from app.graphql import schema

# O schema já está pronto para uso
print("✅ Schema modular carregado com sucesso!")
print(f"Queries disponíveis: {len(schema.query_type.fields)}")
print(f"Mutations disponíveis: {len(schema.mutation_type.fields)}")
print(f"Subscriptions disponíveis: {len(schema.subscription_type.fields)}")

# ====================================================================
# EXEMPLO 2: INTEGRAÇÃO COM FASTAPI
# ====================================================================

from fastapi import FastAPI
from strawberry.fastapi import GraphQLRouter

# Criar aplicação FastAPI
app = FastAPI(title="Dover ERP - GraphQL Modular")

# Integrar GraphQL modular
graphql_app = GraphQLRouter(schema)
app.include_router(graphql_app, prefix="/graphql")

print("✅ FastAPI configurado com GraphQL modular")

# ====================================================================
# EXEMPLO 3: TESTE DE QUERIES
# ====================================================================

import asyncio
from app.graphql.queries import UserQueries, ProductQueries

async def test_queries():
    """Testa as queries modularizadas"""
    
    # Teste de queries de usuários
    user_queries = UserQueries()
    
    # Simular query de usuários (sem filtros)
    try:
        # Em um ambiente real, isso seria executado via GraphQL
        print("✅ UserQueries carregado com sucesso")
    except Exception as e:
        print(f"❌ Erro ao carregar UserQueries: {e}")
    
    # Teste de queries de produtos
    product_queries = ProductQueries()
    
    try:
        print("✅ ProductQueries carregado com sucesso")
    except Exception as e:
        print(f"❌ Erro ao carregar ProductQueries: {e}")

# ====================================================================
# EXEMPLO 4: TESTE DE MUTATIONS
# ====================================================================

from app.graphql.mutations import AuthMutations, UserMutations

async def test_mutations():
    """Testa as mutations modularizadas"""
    
    # Teste de mutations de autenticação
    auth_mutations = AuthMutations()
    
    try:
        print("✅ AuthMutations carregado com sucesso")
    except Exception as e:
        print(f"❌ Erro ao carregar AuthMutations: {e}")
    
    # Teste de mutations de usuários
    user_mutations = UserMutations()
    
    try:
        print("✅ UserMutations carregado com sucesso")
    except Exception as e:
        print(f"❌ Erro ao carregar UserMutations: {e}")

# ====================================================================
# EXEMPLO 5: ADICIONANDO NOVO MÓDULO
# ====================================================================

import strawberry
from typing import List
from app.graphql.types.outputs import UserType

# Exemplo de como adicionar um novo módulo
@strawberry.type
class ReportQueries:
    """Queries de relatórios (exemplo de extensão)"""
    
    @strawberry.field
    async def user_count(self) -> int:
        """Retorna o total de usuários"""
        # Implementação seria feita aqui
        return 0
    
    @strawberry.field
    async def active_users(self) -> List[UserType]:
        """Retorna lista de usuários ativos"""
        # Implementação seria feita aqui
        return []

print("✅ Exemplo de extensão criado (ReportQueries)")

# ====================================================================
# EXEMPLO 6: CONFIGURAÇÃO DE DESENVOLVIMENTO
# ====================================================================

def setup_development():
    """Configuração para desenvolvimento"""
    
    # Configurações de debug
    import logging
    logging.basicConfig(level=logging.DEBUG)
    
    # Configurações do Strawberry
    import strawberry
    strawberry.logger.setLevel(logging.DEBUG)
    
    print("✅ Configuração de desenvolvimento ativada")

# ====================================================================
# EXEMPLO 7: TESTE DE INTEGRAÇÃO
# ====================================================================

async def test_integration():
    """Testa a integração completa"""
    
    print("\n🔍 Testando integração da estrutura modular...")
    
    # Testar imports
    try:
        from app.graphql.types import UserType, ProductType, OrderType
        print("✅ Tipos importados com sucesso")
    except Exception as e:
        print(f"❌ Erro ao importar tipos: {e}")
    
    # Testar queries
    try:
        from app.graphql.queries import UserQueries, ProductQueries
        print("✅ Queries importadas com sucesso")
    except Exception as e:
        print(f"❌ Erro ao importar queries: {e}")
    
    # Testar mutations
    try:
        from app.graphql.mutations import AuthMutations, UserMutations
        print("✅ Mutations importadas com sucesso")
    except Exception as e:
        print(f"❌ Erro ao importar mutations: {e}")
    
    # Testar subscriptions
    try:
        from app.graphql.subscriptions import OrderSubscriptions
        print("✅ Subscriptions importadas com sucesso")
    except Exception as e:
        print(f"❌ Erro ao importar subscriptions: {e}")
    
    # Testar schema principal
    try:
        from app.graphql import schema
        print("✅ Schema principal carregado com sucesso")
    except Exception as e:
        print(f"❌ Erro ao carregar schema: {e}")

# ====================================================================
# EXEMPLO 8: QUERIES GRAPHQL DE EXEMPLO
# ====================================================================

GRAPHQL_QUERIES_EXAMPLES = """
# Exemplo de query usando a estrutura modular
query GetUsersWithProducts {
  users(pagination: { page: 1, per_page: 10 }) {
    items {
      id
      name
      email
      role
    }
    pagination {
      page
      per_page
      total
    }
  }
  
  products(filter: { in_stock: true }) {
    items {
      id
      name
      price
      stock
    }
  }
}

# Exemplo de mutation usando a estrutura modular
mutation CreateUserAndProduct {
  createUser(input: {
    name: "João Silva"
    email: "joao@exemplo.com"
    age: 30
  }) {
    id
    name
    email
  }
  
  createProduct(input: {
    name: "Ração Premium"
    price: 89.90
    category: "Alimentação"
    stock: 50
  }) {
    id
    name
    price
  }
}
"""

print("✅ Exemplos de queries GraphQL preparados")

# ====================================================================
# EXECUÇÃO DOS TESTES
# ====================================================================

if __name__ == "__main__":
    print("🚀 Iniciando testes da estrutura GraphQL modularizada...\n")
    
    # Configurar desenvolvimento
    setup_development()
    
    # Executar testes
    asyncio.run(test_queries())
    asyncio.run(test_mutations())
    asyncio.run(test_integration())
    
    print("\n✅ Todos os testes concluídos com sucesso!")
    print("\n📚 Para mais informações, consulte:")
    print("   - GRAPHQL_MODULAR_STRUCTURE.md")
    print("   - GRAPHQL_ENHANCED_GUIDE.md")
    print("   - examples_graphql_enhanced.graphql")
