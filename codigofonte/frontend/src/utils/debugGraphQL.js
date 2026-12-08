// Debug helper para testar GraphQL diretamente
const GRAPHQL_ENDPOINT = process.env.REACT_APP_API_URL ? 
  `${process.env.REACT_APP_API_URL}/graphql` : 
  'http://localhost:8000/graphql';

export const debugGraphQL = async () => {
  console.log('🔧 DEBUG: Testando GraphQL diretamente...');
  console.log('🌐 Endpoint:', GRAPHQL_ENDPOINT);
  
  try {
    // Teste 1: Verificar se o endpoint responde
    console.log('📡 Teste 1: Verificando endpoint...');
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: '{ __schema { queryType { name } } }'
      })
    });
    
    console.log('📊 Status da resposta:', response.status);
    console.log('📋 Headers:', Object.fromEntries(response.headers.entries()));
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const schemaResult = await response.json();
    console.log('✅ Schema GraphQL:', schemaResult);
    
    // Teste 2: Buscar pedidos
    console.log('\n📦 Teste 2: Buscando pedidos...');
    const ordersResponse = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query GetOrders {
            orders {
              id
              numeroPedido
              idUsuario
              dataPedido
              valorTotal
              status
              itens {
                nomeProduto
                quantidade
                precoUnitario
              }
              enderecoEntrega {
                rua
                cidade
                estado
                cep
              }
            }
          }
        `
      })
    });
    
    console.log('📊 Status da consulta de pedidos:', ordersResponse.status);
    
    if (!ordersResponse.ok) {
      throw new Error(`HTTP ${ordersResponse.status}: ${ordersResponse.statusText}`);
    }
    
    const ordersResult = await ordersResponse.json();
    console.log('🔍 Resultado bruto:', ordersResult);
    
    if (ordersResult.errors) {
      console.error('❌ Erros GraphQL:', ordersResult.errors);
      return { success: false, errors: ordersResult.errors };
    }
    
    const orders = ordersResult.data.orders;
    console.log('📦 Pedidos encontrados:', orders.length);
    console.log('🔍 Detalhes dos pedidos:', orders);
    
    // Teste 3: Processar dados como o frontend faria
    console.log('\n🔄 Teste 3: Processando dados...');
    const processedOrders = orders.map(order => ({
      id: order.id,
      numeroPedido: order.numeroPedido || `Pedido #${order.id.slice(-6)}`,
      valor: order.valorTotal ? `R$ ${order.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` 
             : order.totalAmount ? `R$ ${order.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` 
             : 'R$ 0,00',
      status: order.status || 'Pendente',
      dataPedido: order.dataPedido ? new Date(order.dataPedido).toLocaleDateString('pt-BR') 
                  : order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR') 
                  : new Date().toLocaleDateString('pt-BR'),
      usuario: order.idUsuario || order.userId || 'Usuário Desconhecido',
      // Dados completos para detalhes
      itens: order.itens || [],
      enderecoEntrega: order.enderecoEntrega || null,
      products: order.products || []
    }));
    
    console.log('✅ Dados processados:', processedOrders);
    
    return { 
      success: true, 
      orders: processedOrders, 
      rawData: ordersResult 
    };
    
  } catch (error) {
    console.error('❌ Erro no debug GraphQL:', error);
    console.error('🔍 Stack trace:', error.stack);
    return { success: false, error: error.message };
  }
};

// Função para executar debug no console do navegador
window.debugGraphQL = debugGraphQL;
