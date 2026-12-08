// Script de teste rápido para executar no console do navegador
// Copie e cole este código no console do navegador em http://localhost:3000/pedidos

const quickTest = async () => {
  console.clear();
  console.log('=== TESTE RÁPIDO DE CONEXÃO GRAPHQL ===');
  
  const endpoint = 'http://localhost:8000/graphql';
  
  try {
    console.log('1. Testando conexão básica...');
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: '{ __schema { queryType { name } } }'
      })
    });
    
    console.log('Status:', response.status);
    console.log('OK:', response.ok);
    
    if (response.ok) {
      console.log('✅ Conexão básica funcionando!');
      
      console.log('2. Testando query de pedidos...');
      const ordersResponse = await fetch(endpoint, {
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
                status
                valorTotal
                idUsuario
              }
            }
          `
        })
      });
      
      const ordersResult = await ordersResponse.json();
      console.log('Resultado da query de pedidos:', ordersResult);
      
      if (ordersResult.data && ordersResult.data.orders) {
        console.log('✅ Query de pedidos funcionando!');
        console.log('📦 Pedidos encontrados:', ordersResult.data.orders.length);
        console.log('🔍 Dados dos pedidos:', ordersResult.data.orders);
      } else {
        console.log('❌ Problema na query de pedidos');
        console.log('Erros:', ordersResult.errors);
      }
      
    } else {
      console.log('❌ Erro na conexão:', response.statusText);
    }
    
  } catch (error) {
    console.log('❌ Erro no teste:', error);
  }
  
  console.log('=== FIM DO TESTE ===');
};

// Executar automaticamente
quickTest();

// Disponibilizar globalmente
window.quickTest = quickTest;
