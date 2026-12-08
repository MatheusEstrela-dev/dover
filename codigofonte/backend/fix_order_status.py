"""
Script para corrigir status de pedidos invalidos no Azure Cosmos DB
Altera 'processando' para 'em_andamento' (valor valido do enum)
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

# String de conexão do Azure Cosmos DB
AZURE_CONNECTION_STRING = "mongodb+srv://<usuario>:<senha>@<seu-cluster>/"
DATABASE_NAME = "Dover"

async def fix_order_status():
    print('=== CONECTANDO AO AZURE COSMOS DB ===')
    client = AsyncIOMotorClient(AZURE_CONNECTION_STRING)
    db = client[DATABASE_NAME]

    # Testar conexão
    try:
        await client.admin.command('ping')
        print('[OK] Conectado ao Azure Cosmos DB com sucesso!')
    except Exception as e:
        print(f'[ERRO] Erro ao conectar: {e}')
        return

    print('\n=== VERIFICANDO PEDIDOS COM STATUS INVALIDO ===')

    # Buscar pedidos com status 'processando'
    invalid_orders = await db.orders.count_documents({'status': 'processando'})
    print(f'[INFO] Pedidos com status "processando": {invalid_orders}')

    if invalid_orders > 0:
        print('\n=== CORRIGINDO STATUS DOS PEDIDOS ===')

        # Atualizar status de 'processando' para 'em_andamento'
        result = await db.orders.update_many(
            {'status': 'processando'},
            {'$set': {'status': 'em_andamento'}}
        )

        print(f'[OK] {result.modified_count} pedidos atualizados')
        print(f'[INFO] Status alterado: "processando" -> "em_andamento"')
    else:
        print('[INFO] Nenhum pedido com status invalido encontrado')

    print('\n=== VERIFICANDO TODOS OS STATUS ===')

    # Listar todos os status únicos
    pipeline = [
        {
            '$group': {
                '_id': '$status',
                'count': {'$sum': 1}
            }
        },
        {
            '$sort': {'count': -1}
        }
    ]

    status_counts = await db.orders.aggregate(pipeline).to_list(length=100)

    print('\nDistribuicao de status nos pedidos:')
    for item in status_counts:
        status = item['_id']
        count = item['count']
        print(f'  {status}: {count} pedidos')

    print('\n=== VALORES VALIDOS DO ENUM OrderStatus ===')
    valid_statuses = [
        'pendente',
        'em_andamento',
        'enviado',
        'entregue',
        'concluído',
        'cancelado'
    ]
    print('Valores aceitos pelo GraphQL:')
    for status in valid_statuses:
        print(f'  - {status}')

    print('\n[OK] Correcao concluida com sucesso!')
    client.close()

if __name__ == '__main__':
    asyncio.run(fix_order_status())
