#!/usr/bin/env python3
"""
🚀 SCRIPT DE MIGRAÇÃO E TESTE - MODELO APRIMORADO DE PEDIDOS

Este script:
1. Conecta ao MongoDB Azure
2. Cria pedidos de exemplo baseados no seu JSON
3. Testa as novas queries
4. Migra dados existentes (se houver)

Uso:
    python migrar_pedidos_aprimorados.py
"""

import asyncio
from datetime import datetime
from app.database import connect_to_mongo, close_mongo_connection
from app.models import Order, ItemPedido, EnderecoEntrega


async def criar_pedido_exemplo():
    """Cria um pedido de exemplo baseado no seu JSON"""
    print("🛒 Criando pedido de exemplo baseado no seu JSON...")
    
    # Dados do seu exemplo JSON
    itens_exemplo = [
        ItemPedido(
            nomeProduto="Teclado Mecânico HyperX Alloy Origins Core",
            quantidade=1,
            precoUnitario=599.90
        ),
        ItemPedido(
            nomeProduto="Mouse Gamer Logitech G502 HERO",
            quantidade=1,
            precoUnitario=349.99
        )
    ]
    
    endereco_exemplo = EnderecoEntrega(
        rua="Rua das Flores, 123",
        cidade="Belo Horizonte",
        estado="MG",
        cep="30123-456"
    )
    
    # Criar pedido
    pedido = Order(
        numeroPedido="PED-2025001",
        idUsuario="65e23c7b2e3f4a5b6c7d8e9f",
        dataPedido=datetime.fromisoformat("2025-07-20T10:30:00"),
        status="Processando",
        itens=itens_exemplo,
        valorTotal=949.89,
        enderecoEntrega=endereco_exemplo
    )
    
    await pedido.save()
    print(f"✅ Pedido criado com ID: {pedido.id}")
    return pedido


async def criar_pedidos_adicionais():
    """Cria pedidos adicionais para teste"""
    print("📦 Criando pedidos adicionais para teste...")
    
    pedidos = [
        {
            "numeroPedido": "PED-2025002",
            "idUsuario": "65e23c7b2e3f4a5b6c7d8e9f",
            "status": "Concluído",
            "itens": [
                ItemPedido(nomeProduto="Smartphone Samsung Galaxy", quantidade=1, precoUnitario=1200.00)
            ],
            "endereco": EnderecoEntrega(
                rua="Av. Paulista, 1000",
                cidade="São Paulo",
                estado="SP",
                cep="01310-100"
            )
        },
        {
            "numeroPedido": "PED-2025003",
            "idUsuario": "75f34d8c3e4f5b6c7d8e9f10",
            "status": "Pendente",
            "itens": [
                ItemPedido(nomeProduto="Notebook Dell Inspiron", quantidade=1, precoUnitario=2500.00),
                ItemPedido(nomeProduto="Mouse Pad Gamer", quantidade=1, precoUnitario=50.00)
            ],
            "endereco": EnderecoEntrega(
                rua="Rua Oscar Freire, 500",
                cidade="São Paulo",
                estado="SP",
                cep="01426-001"
            )
        },
        {
            "numeroPedido": "PED-2025004",
            "idUsuario": "85g45e9d4f5g6c7d8e9f1021",
            "status": "Processando",
            "itens": [
                ItemPedido(nomeProduto="Cadeira Gamer", quantidade=1, precoUnitario=800.00)
            ],
            "endereco": EnderecoEntrega(
                rua="Rua das Palmeiras, 200",
                cidade="Belo Horizonte",
                estado="MG",
                cep="30140-000"
            )
        }
    ]
    
    for dados in pedidos:
        valor_total = sum(item.quantidade * item.precoUnitario for item in dados["itens"])
        
        pedido = Order(
            numeroPedido=dados["numeroPedido"],
            idUsuario=dados["idUsuario"],
            dataPedido=datetime.now(),
            status=dados["status"],
            itens=dados["itens"],
            valorTotal=valor_total,
            enderecoEntrega=dados["endereco"]
        )
        
        await pedido.save()
        print(f"✅ Pedido {dados['numeroPedido']} criado com valor R$ {valor_total:.2f}")


async def testar_queries():
    """Testa as novas queries do modelo aprimorado"""
    print("\n🔍 Testando queries do modelo aprimorado...")
    
    # 1. Buscar todos os pedidos
    print("\n1️⃣ Buscando todos os pedidos:")
    pedidos = await Order.find_all().to_list()
    for pedido in pedidos:
        print(f"   📋 {pedido.numeroPedido or 'SEM-NUMERO'} - {pedido.status} - R$ {pedido.valorTotal or pedido.total_amount or 0:.2f}")
    
    # 2. Buscar por número do pedido
    print("\n2️⃣ Buscando pedido PED-2025001:")
    pedido = await Order.find_one(Order.numeroPedido == "PED-2025001")
    if pedido:
        print(f"   ✅ Encontrado: {pedido.numeroPedido} - {pedido.status}")
        print(f"   👤 Usuário: {pedido.idUsuario}")
        print(f"   💰 Valor: R$ {pedido.valorTotal:.2f}")
        if pedido.enderecoEntrega:
            print(f"   📍 Cidade: {pedido.enderecoEntrega.cidade}")
    else:
        print("   ❌ Não encontrado")
    
    # 3. Buscar por cidade
    print("\n3️⃣ Buscando pedidos de Belo Horizonte:")
    pedidos_bh = await Order.find({"enderecoEntrega.cidade": "Belo Horizonte"}).to_list()
    for pedido in pedidos_bh:
        print(f"   📦 {pedido.numeroPedido} - R$ {pedido.valorTotal:.2f}")
    
    # 4. Buscar por usuário
    print("\n4️⃣ Buscando pedidos do usuário 65e23c7b2e3f4a5b6c7d8e9f:")
    pedidos_usuario = await Order.find(Order.idUsuario == "65e23c7b2e3f4a5b6c7d8e9f").to_list()
    for pedido in pedidos_usuario:
        print(f"   🛒 {pedido.numeroPedido} - {pedido.status}")


async def migrar_dados_existentes():
    """Migra dados existentes para o novo formato"""
    print("\n🔄 Verificando dados existentes para migração...")
    
    # Buscar pedidos sem numeroPedido
    pedidos_sem_numero = await Order.find(Order.numeroPedido == None).to_list()
    
    if not pedidos_sem_numero:
        print("✅ Todos os pedidos já possuem número. Nenhuma migração necessária.")
        return
    
    print(f"📊 Encontrados {len(pedidos_sem_numero)} pedidos para migrar...")
    
    for pedido in pedidos_sem_numero:
        # Gerar número único
        numero = f"PED-{datetime.now().year}{datetime.now().month:02d}-{str(pedido.id)[-6:]}"
        
        # Migrar campos se necessário
        if not pedido.numeroPedido:
            pedido.numeroPedido = numero
        
        if pedido.user_id and not pedido.idUsuario:
            pedido.idUsuario = pedido.user_id
        
        if pedido.total_amount and not pedido.valorTotal:
            pedido.valorTotal = pedido.total_amount
        
        if not pedido.dataPedido:
            pedido.dataPedido = pedido.created_at
        
        pedido.updated_at = datetime.now()
        await pedido.save()
        
        print(f"✅ Migrado: {numero}")


async def exibir_resumo():
    """Exibe resumo dos dados"""
    print("\n📊 RESUMO DOS DADOS:")
    print("=" * 50)
    
    total_pedidos = await Order.count()
    print(f"📦 Total de pedidos: {total_pedidos}")
    
    # Pedidos por status
    statuses = ["Pendente", "Processando", "Concluído", "pending", "completed", "cancelled"]
    for status in statuses:
        count = await Order.find(Order.status == status).count()
        if count > 0:
            print(f"   📋 {status}: {count}")
    
    # Pedidos com novo formato
    com_numero = await Order.find(Order.numeroPedido != None).count()
    print(f"🆕 Com número do pedido: {com_numero}")
    
    com_endereco = await Order.find(Order.enderecoEntrega != None).count()
    print(f"🏠 Com endereço de entrega: {com_endereco}")
    
    # Valor total
    pedidos = await Order.find_all().to_list()
    valor_total = sum((p.valorTotal or p.total_amount or 0) for p in pedidos)
    print(f"💰 Valor total dos pedidos: R$ {valor_total:.2f}")


async def main():
    """Função principal"""
    print("🚀 INICIANDO MIGRAÇÃO E TESTE DO MODELO APRIMORADO")
    print("=" * 60)
    
    try:
        # Conectar ao banco
        print("🔌 Conectando ao MongoDB...")
        await connect_to_mongo()
        print("✅ Conectado com sucesso!")
        
        # Verificar se já existe o pedido exemplo
        pedido_existente = await Order.find_one(Order.numeroPedido == "PED-2025001")
        
        if not pedido_existente:
            # Criar pedido de exemplo
            await criar_pedido_exemplo()
            
            # Criar pedidos adicionais
            await criar_pedidos_adicionais()
        else:
            print("ℹ️ Pedido exemplo já existe. Pulando criação...")
        
        # Migrar dados existentes
        await migrar_dados_existentes()
        
        # Testar queries
        await testar_queries()
        
        # Exibir resumo
        await exibir_resumo()
        
        print("\n🎉 MIGRAÇÃO E TESTE CONCLUÍDOS COM SUCESSO!")
        print("\n📝 PRÓXIMOS PASSOS:")
        print("1. Inicie a API: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000")
        print("2. Acesse: http://localhost:8000/graphql")
        print("3. Use as queries do arquivo: queries_modelo_aprimorado.graphql")
        
    except Exception as e:
        print(f"❌ Erro durante a execução: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        # Fechar conexão
        await close_mongo_connection()
        print("\n🔌 Conexão fechada.")


if __name__ == "__main__":
    asyncio.run(main())
