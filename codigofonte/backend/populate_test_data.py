#!/usr/bin/env python3
"""
Script para popular o banco de dados com dados de teste
"""
import asyncio
import sys
import os
from datetime import datetime
from bson import ObjectId

# Adicionar o diretório do app ao path
sys.path.append(os.path.join(os.path.dirname(__file__), 'app'))

from app.database import connect_to_mongo
from app.models import User, Product, Order, EnderecoEntrega, ProductItem

async def populate_database():
    """Popula o banco de dados com dados de teste"""
    
    print("🔄 Iniciando população do banco de dados...")
    
    # Inicializar conexão com o banco
    await connect_to_mongo()
    
    # Limpar dados existentes
    print("🧹 Limpando dados existentes...")
    await User.delete_all()
    await Product.delete_all()
    await Order.delete_all()
    
    # Criar usuários
    print("👥 Criando usuários...")
    users = [
        User(name="Cliente Teste", email="cliente@teste.com", age=30),
        User(name="Administrador Dover", email="admin@dover.com", age=35),
        User(name="Maria Silva", email="maria@exemplo.com", age=28),
    ]
    
    for user in users:
        await user.save()
        print(f"✅ Usuário criado: {user.name} (ID: {user.id})")
    
    # Criar produtos
    print("📦 Criando produtos...")
    products = [
        Product(name="Creme de hidratação", description="Creme para hidratação da pele", price=89.90, category="Cosméticos", stock=80),
        Product(name="Roteador TP-Link M4", description="Roteador Wi-Fi 6", price=4500.0, category="Eletrônicos", stock=15),
        Product(name="Playstation 5", description="Console de videogame", price=4500.0, category="Gaming", stock=12),
        Product(name="Ração Premium para Cães", description="Ração super premium", price=89.90, category="Pet", stock=50),
    ]
    
    for product in products:
        await product.save()
        print(f"✅ Produto criado: {product.name} (ID: {product.id})")
    
    # Criar pedidos
    print("📋 Criando pedidos...")
    
    # Buscar usuários e produtos criados
    users_list = await User.find_all().to_list()
    products_list = await Product.find_all().to_list()
    
    if not users_list or not products_list:
        print("❌ Erro: Usuários ou produtos não encontrados")
        return
    
    # Pedido 1
    order1 = Order(
        numeroPedido="ORD-20251012-001",
        user_id=users_list[0].id,
        status="pendente",
        total_amount=179.8,
        products=[
            ProductItem(produto=products_list[0].name, preco=products_list[0].price, quantidade=2)
        ],
        enderecoEntrega=EnderecoEntrega(
            rua="Rua das Flores, 123",
            cidade="São Paulo",
            estado="SP",
            cep="01234-567"
        )
    )
    await order1.save()
    print(f"✅ Pedido criado: {order1.numeroPedido} (ID: {order1.id})")
    
    # Pedido 2
    order2 = Order(
        numeroPedido="ORD-20251012-002",
        user_id=users_list[1].id,
        status="enviado",
        total_amount=4500.0,
        products=[
            ProductItem(produto=products_list[1].name, preco=products_list[1].price, quantidade=1)
        ],
        enderecoEntrega=EnderecoEntrega(
            rua="Av. Paulista, 1000",
            cidade="São Paulo",
            estado="SP",
            cep="01310-100"
        )
    )
    await order2.save()
    print(f"✅ Pedido criado: {order2.numeroPedido} (ID: {order2.id})")
    
    # Pedido 3
    order3 = Order(
        numeroPedido="ORD-20251012-003",
        user_id=users_list[2].id,
        status="concluído",
        total_amount=89.9,
        products=[
            ProductItem(produto=products_list[3].name, preco=products_list[3].price, quantidade=1)
        ],
        enderecoEntrega=EnderecoEntrega(
            rua="Rua Augusta, 456",
            cidade="São Paulo",
            estado="SP",
            cep="01305-000"
        )
    )
    await order3.save()
    print(f"✅ Pedido criado: {order3.numeroPedido} (ID: {order3.id})")
    
    print("\n🎉 Banco de dados populado com sucesso!")
    print(f"📊 Resumo:")
    print(f"   - {len(users_list)} usuários")
    print(f"   - {len(products_list)} produtos")
    print(f"   - 3 pedidos")

if __name__ == "__main__":
    asyncio.run(populate_database())
