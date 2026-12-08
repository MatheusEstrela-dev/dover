#!/usr/bin/env python3
"""
Script para testar conexão direta com MongoDB e listar pedidos
"""
import asyncio
import os
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie, Document
from typing import Optional, List
from datetime import datetime
from pydantic import Field
import sys

# Definir modelo Order simplificado para teste
class Order(Document):
    numeroPedido: Optional[str] = None
    idUsuario: Optional[str] = None
    dataPedido: Optional[datetime] = None
    valorTotal: Optional[float] = None
    status: Optional[str] = None
    itens: Optional[List] = None
    enderecoEntrega: Optional[dict] = None
    userId: Optional[str] = None
    totalAmount: Optional[float] = None
    products: Optional[List] = None
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None

    class Settings:
        name = "orders"  # Nome da coleção no MongoDB


async def test_mongodb_connection():
    """Testa conexão direta com MongoDB Azure"""
    try:
        print("🔄 Testando conexão com MongoDB Azure...")
        
        # String de conexão do Azure Cosmos DB
        connection_string = "mongodb+srv://<usuario>:<senha>@<seu-cluster>/"
        database_name = "Dover"
        
        # Criar cliente
        client = AsyncIOMotorClient(connection_string)
        
        # Selecionar database
        database = client[database_name]
        
        # Testar conexão
        await client.admin.command('ping')
        print("✅ Conectado ao MongoDB Azure")
        
        # Inicializar Beanie
        await init_beanie(database=database, document_models=[Order])
        print("✅ Beanie inicializado")
        
        # Listar coleções
        collections = await database.list_collection_names()
        print(f"📁 Coleções disponíveis: {collections}")
        
        # Contar documentos na coleção orders
        orders_count = await database.orders.count_documents({})
        print(f"📊 Total de pedidos na coleção 'orders': {orders_count}")
        
        if orders_count > 0:
            # Buscar alguns pedidos usando pymongo diretamente
            print("\n🔍 Primeiros 3 pedidos (pymongo direto):")
            async for doc in database.orders.find().limit(3):
                print(f"  - ID: {doc.get('_id')}")
                print(f"    Status: {doc.get('status', 'N/A')}")
                print(f"    Valor: {doc.get('valorTotal', doc.get('totalAmount', 'N/A'))}")
                print(f"    Data: {doc.get('dataPedido', doc.get('createdAt', 'N/A'))}")
                print()
            
            # Buscar usando Beanie
            print("🔍 Primeiros 3 pedidos (Beanie ODM):")
            orders = await Order.find().limit(3).to_list()
            for order in orders:
                print(f"  - ID: {order.id}")
                print(f"    Status: {order.status}")
                print(f"    Valor: {order.valorTotal or order.totalAmount}")
                print(f"    Data: {order.dataPedido or order.createdAt}")
                print()
        
        # Testar estrutura de um documento
        sample_doc = await database.orders.find_one()
        if sample_doc:
            print("📋 Estrutura de um documento de exemplo:")
            for key, value in sample_doc.items():
                print(f"  {key}: {type(value).__name__} = {str(value)[:50]}{'...' if len(str(value)) > 50 else ''}")
        
        # Fechar conexão
        client.close()
        print("\n✅ Teste concluído com sucesso!")
        
    except Exception as e:
        print(f"❌ Erro na conexão: {e}")
        import traceback
        traceback.print_exc()
        return False
    
    return True


async def test_graphql_query_structure():
    """Testa a estrutura esperada pela query GraphQL"""
    try:
        print("\n🔍 Testando estrutura GraphQL...")
        
        connection_string = "mongodb+srv://<usuario>:<senha>@<seu-cluster>/"
        database_name = "Dover"
        
        client = AsyncIOMotorClient(connection_string)
        database = client[database_name]
        
        # Buscar um documento e verificar campos que o GraphQL espera
        sample_doc = await database.orders.find_one()
        
        if sample_doc:
            print("✅ Documento encontrado!")
            
            # Campos que o GraphQL espera
            expected_fields = [
                'id', 'numeroPedido', 'idUsuario', 'dataPedido', 
                'valorTotal', 'status', 'itens', 'enderecoEntrega',
                'userId', 'totalAmount', 'products', 'createdAt', 'updatedAt'
            ]
            
            print("\n📋 Verificação de campos esperados pelo GraphQL:")
            for field in expected_fields:
                if field == 'id':
                    # ID é o _id do MongoDB
                    has_field = '_id' in sample_doc
                    value = sample_doc.get('_id') if has_field else None
                else:
                    has_field = field in sample_doc
                    value = sample_doc.get(field) if has_field else None
                
                status = "✅" if has_field else "❌"
                print(f"  {status} {field}: {value}")
            
            print(f"\n📊 Total de campos no documento: {len(sample_doc)}")
            print("🔑 Todos os campos disponíveis:")
            for key in sample_doc.keys():
                print(f"  - {key}")
        
        client.close()
        
    except Exception as e:
        print(f"❌ Erro no teste GraphQL: {e}")


if __name__ == "__main__":
    print("🧪 Teste de Conexão MongoDB Azure - Dover")
    print("=" * 50)
    
    # Executar testes
    success = asyncio.run(test_mongodb_connection())
    
    if success:
        asyncio.run(test_graphql_query_structure())
    
    print("\n" + "=" * 50)
    print("✅ Teste finalizado!")
