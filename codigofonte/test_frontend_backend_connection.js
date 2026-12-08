// Teste de conexão Frontend -> Backend
// Execute no console do navegador em http://localhost:3000/pedidos

const testBackendConnection = async () => {
  console.clear();
  console.log('🧪 TESTE: Frontend -> Backend -> MongoDB Azure');
  console.log('=' * 50);
  
  const GRAPHQL_ENDPOINT = 'http://localhost:8000/graphql';
  
  const query = `
    query TestePedidos {
      orders {
        id
        numeroPedido
        idUsuario
        dataPedido
        status
        valorTotal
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
  `;
  
  try {
    console.log('📡 Fazendo requisição para:', GRAPHQL_ENDPOINT);
    
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query })
    });
    
    console.log('📊 Status HTTP:', response.status);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    const result = await response.json();
    
    if (result.errors) {
      console.error('❌ Erros GraphQL:', result.errors);
      return;
    }
    
    const orders = result.data.orders;
    console.log('✅ Conexão bem-sucedida!');
    console.log('📦 Total de pedidos:', orders.length);
    
    if (orders.length > 0) {
      console.log('🔍 Exemplo de pedido:');
      console.log(orders[0]);
      
      console.log('📋 Resumo dos pedidos:');
      orders.forEach((order, index) => {
        console.log(`  ${index + 1}. ${order.numeroPedido} - ${order.status} - R$ ${order.valorTotal}`);
      });
      
      // Testar processamento como o frontend faz
      console.log('🔄 Testando processamento do frontend...');
      const processedOrders = orders.map(order => ({
        id: order.id,
        numeroPedido: order.numeroPedido || `Pedido #${order.id.slice(-6)}`,
        valor: order.valorTotal ? `R$ ${order.valorTotal.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}` 
               : 'R$ 0,00',
        status: order.status || 'Pendente',
        dataPedido: order.dataPedido ? new Date(order.dataPedido).toLocaleDateString('pt-BR') 
                    : new Date().toLocaleDateString('pt-BR'),
        usuario: order.idUsuario || 'Usuário Desconhecido',
        itens: order.itens || [],
        enderecoEntrega: order.enderecoEntrega || null
      }));
      
      console.log('✅ Dados processados para o frontend:');
      console.log(processedOrders);
      
    } else {
      console.log('⚠️ Nenhum pedido encontrado no banco de dados');
    }
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error);
  }
  
  console.log('=' * 50);
  console.log('🏁 Teste concluído');
};

// Executar o teste
testBackendConnection();

// Disponibilizar globalmente
window.testBackendConnection = testBackendConnection;














