// Teste de integração Frontend -> GraphQL -> MongoDB
import { fetchOrders } from '../services/graphql';

export const testFullIntegration = async () => {
  console.log('🧪 === TESTE DE INTEGRAÇÃO DOVER ===');
  console.log('');
  
  try {
    console.log('🔄 1. Testando conexão com backend...');
    
    // Teste básico de conectividade
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    const healthResponse = await fetch(`${apiUrl}/docs`);
    if (healthResponse.ok) {
      console.log('✅ Backend está online');
    } else {
      console.log('❌ Backend offline');
      return false;
    }
    
    console.log('🔄 2. Testando GraphQL endpoint...');
    
    // Teste do GraphQL
    const graphqlResponse = await fetch(`${apiUrl}/graphql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: '{ orders { id status } }'
      })
    });
    
    if (graphqlResponse.ok) {
      const result = await graphqlResponse.json();
      if (result.data && result.data.orders) {
        console.log('✅ GraphQL funcionando:', result.data.orders.length, 'pedidos encontrados');
      } else if (result.errors) {
        console.log('❌ Erro no GraphQL:', result.errors);
        return false;
      }
    } else {
      console.log('❌ GraphQL endpoint com erro');
      return false;
    }
    
    console.log('🔄 3. Testando função fetchOrders...');
    
    // Teste da função do frontend
    const orders = await fetchOrders();
    
    if (orders && orders.length > 0) {
      console.log('✅ Dados carregados com sucesso!');
      console.log('📊 Detalhes dos dados:');
      console.log(`   - Total de pedidos: ${orders.length}`);
      console.log(`   - Primeiro pedido: ${orders[0].numeroPedido}`);
      console.log(`   - Status: ${orders[0].status}`);
      console.log(`   - Valor: ${orders[0].valor}`);
      console.log(`   - Usuário: ${orders[0].usuario}`);
      
      // Verificar estrutura dos dados
      const firstOrder = orders[0];
      const hasRequiredFields = firstOrder.id && firstOrder.numeroPedido && firstOrder.status;
      
      if (hasRequiredFields) {
        console.log('✅ Estrutura de dados correta');
      } else {
        console.log('⚠️ Estrutura de dados incompleta');
      }
      
      console.log('');
      console.log('🎉 === INTEGRAÇÃO FUNCIONANDO ===');
      console.log('✅ Frontend conectado ao MongoDB via GraphQL');
      console.log('✅ Dados reais sendo exibidos');
      console.log('✅ Queries funcionando corretamente');
      
      return true;
      
    } else {
      console.log('❌ Nenhum dado retornado');
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erro no teste de integração:', error);
    console.log('');
    console.log('🔧 Possíveis soluções:');
    console.log('1. Verificar se o backend está rodando: http://localhost:8000');
    console.log('2. Verificar conexão com MongoDB Azure');
    console.log('3. Verificar configurações de CORS');
    console.log('4. Verificar se as dependências estão instaladas');
    
    return false;
  }
};

// Função para executar automaticamente no console do navegador
export const runAutoTest = () => {
  console.log('Para testar a integração, execute: testFullIntegration()');
  window.testFullIntegration = testFullIntegration;
};
