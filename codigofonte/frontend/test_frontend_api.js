// Teste direto da conectividade frontend -> backend
const testFrontendAPI = async () => {
  console.log('🧪 Testando conectividade Frontend -> Backend');
  
  // Simular exatamente o que o React faz
  const GRAPHQL_ENDPOINT = process.env.REACT_APP_API_URL ? 
    `${process.env.REACT_APP_API_URL}/graphql` : 
    'http://localhost:8000/graphql';
  
  console.log('🌐 Endpoint:', GRAPHQL_ENDPOINT);
  
  const GET_ORDERS_QUERY = `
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
        userId
        totalAmount
        products
        createdAt
        updatedAt
      }
    }
  `;

  try {
    console.log('📡 Fazendo requisição...');
    
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: GET_ORDERS_QUERY
      })
    });

    console.log('📊 Status:', response.status);
    console.log('📋 Headers:', response.headers);

    if (!response.ok) {
      console.error('❌ Erro HTTP:', response.status, response.statusText);
      return false;
    }

    const result = await response.json();
    console.log('🔍 Resultado completo:', JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error('❌ Erros GraphQL:', result.errors);
      return false;
    }
    
    if (result.data && result.data.orders) {
      const orders = result.data.orders;
      console.log(`✅ Sucesso! ${orders.length} pedidos encontrados`);
      
      // Processar dados como o React faz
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
      }));
      
      console.log('📦 Pedidos processados:', processedOrders);
      return true;
    } else {
      console.error('❌ Dados não encontrados na resposta');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erro na requisição:', error);
    console.error('🔍 Stack trace:', error.stack);
    return false;
  }
};

// Executar teste
testFrontendAPI().then(success => {
  console.log(success ? '✅ Teste passou!' : '❌ Teste falhou!');
});
