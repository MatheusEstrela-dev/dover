// Utilitário para testar conexão com backend GraphQL
export const testBackendConnection = async () => {
  try {
    console.log('🔄 Testando conexão com backend...');
    
    // Teste 1: Ping básico
    const apiUrl = process.env.REACT_APP_API_URL || 'http://localhost:8000';
    const pingResponse = await fetch(`${apiUrl}/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (pingResponse.ok) {
      console.log('✅ Backend está respondendo');
    } else {
      console.log('⚠️ Backend respondeu mas com erro:', pingResponse.status);
    }
    
    // Teste 2: GraphQL endpoint
    const graphqlResponse = await fetch(`${apiUrl}/graphql`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query TestConnection {
            __schema {
              types {
                name
              }
            }
          }
        `
      })
    });
    
    if (graphqlResponse.ok) {
      const result = await graphqlResponse.json();
      console.log('✅ GraphQL endpoint funcionando:', result.data ? 'Schema OK' : 'Schema Error');
      return true;
    } else {
      console.log('❌ GraphQL endpoint com erro:', graphqlResponse.status);
      return false;
    }
    
  } catch (error) {
    console.error('❌ Erro na conexão:', error);
    console.log('🔧 Verifique se:');
    console.log('  1. Backend está rodando: uvicorn app.main:app --reload --host 0.0.0.0 --port 8000');
    console.log('  2. MongoDB está conectado');
    console.log('  3. Não há bloqueio de CORS');
    return false;
  }
};

export const testMongoConnection = async () => {
  try {
    console.log('🔄 Testando conexão com MongoDB...');
    
    const response = await fetch('http://localhost:8000/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        query: `
          query TestMongo {
            orders {
              id
            }
          }
        `
      })
    });
    
    if (response.ok) {
      const result = await response.json();
      if (result.data && result.data.orders) {
        console.log('✅ MongoDB conectado:', result.data.orders.length, 'pedidos encontrados');
        return result.data.orders.length;
      } else if (result.errors) {
        console.error('❌ Erro no GraphQL:', result.errors);
        return false;
      }
    }
    
    return false;
  } catch (error) {
    console.error('❌ Erro ao testar MongoDB:', error);
    return false;
  }
};

export const getConnectionStatus = async () => {
  const backendOk = await testBackendConnection();
  const mongoCount = await testMongoConnection();
  
  return {
    backend: backendOk,
    mongo: mongoCount !== false,
    orderCount: typeof mongoCount === 'number' ? mongoCount : 0,
    status: backendOk && mongoCount !== false ? 'connected' : 'disconnected'
  };
};
