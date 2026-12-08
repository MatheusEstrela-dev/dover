/**
 * Dover Mobile - API Service
 * Serviço de comunicação com backend GraphQL
 */

import axios from 'axios';
import { networkMonitor } from './networkMonitor';

// Importa configuração com IP auto-detectado
let API_CONFIG;
try {
  API_CONFIG = require('../../api.config.js');
  console.log('✅ Configuração de IP carregada:', API_CONFIG.API_URL);
} catch (error) {
  console.warn('⚠️  api.config.js não encontrado. Execute: npm run detect-ip');
  console.warn('   Usando fallback: localhost');
  API_CONFIG = {
    API_URL: 'http://localhost:8000',
  };
}

// ============================================
// CONFIGURAÇÃO DE PERFIS (DEV/PROD)
// ============================================
// Detecta automaticamente o ambiente:
// - __DEV__ === true: Desenvolvimento (LOCAL)
// - __DEV__ === false: Produção (PRODUCTION)
const ACTIVE_PROFILE = __DEV__ ? 'LOCAL' : 'PRODUCTION';

const PROFILES = {
  LOCAL: {
    name: 'Desenvolvimento Local',
    url: API_CONFIG.API_URL, // IP auto-detectado
    description: 'Conecta ao backend local via IP detectado',
  },
  PRODUCTION: {
    name: 'Produção Azure',
    url: 'https://apidover.azurewebsites.net',
    description: 'Conecta ao backend em produção no Azure',
  },
};

const API_URL = PROFILES[ACTIVE_PROFILE].url;

// Log do perfil ativo
console.log('🔧 PERFIL ATIVO:', PROFILES[ACTIVE_PROFILE].name);
console.log('📝 Descrição:', PROFILES[ACTIVE_PROFILE].description);

const GRAPHQL_ENDPOINT = `${API_URL}/graphql`;
const REST_ENDPOINT = `${API_URL}/auth`;

// Log da URL sendo usada
console.log('🌐 API_URL configurada:', API_URL);
console.log('🔐 REST_ENDPOINT:', REST_ENDPOINT);

// Cliente HTTP
const apiClient = axios.create({
  baseURL: API_URL,
  timeout: 15000, // Aumentado para 15s
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor de requisição para debug e monitoramento
apiClient.interceptors.request.use(
  (config) => {
    console.log('📤 Requisição:', config.method?.toUpperCase(), config.url);

    // Log no Reactotron (se disponível)
    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.apiCall(
        config.method?.toUpperCase() || 'GET',
        config.url || '',
        config.data
      );
    }

    // Salvar timestamp para calcular duração
    (config as any).metadata = { startTime: Date.now() };

    return config;
  },
  (error) => {
    console.error('❌ Erro na requisição:', error);

    // Log no Reactotron
    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.error('Erro na requisição', error);
    }

    return Promise.reject(error);
  }
);

// Interceptor de resposta para debug
apiClient.interceptors.response.use(
  (response) => {
    console.log('✅ Resposta:', response.status, response.config.url);

    // Log no Reactotron
    if (__DEV__ && (global as any).Reactotron) {
      (global as any).Reactotron.success(
        `${response.status} ${response.config.url}`,
        response.data
      );
    }

    // Monitorar uso de dados
    const startTime = (response.config as any).metadata?.startTime;
    const duration = startTime ? Date.now() - startTime : undefined;
    
    networkMonitor.recordRequest(
      response.config.url || '',
      response.config.method || 'GET',
      response.config.data,
      response.data,
      response.status,
      duration
    ).catch(err => console.error('Erro ao registrar requisição:', err));

    return response;
  },
  (error) => {
    console.error('❌ Erro na resposta:', error.message);

    if (error.response) {
      console.error('📋 Status:', error.response.status);
      console.error('📋 Data:', error.response.data);

      // Log no Reactotron
      if (__DEV__ && (global as any).Reactotron) {
        (global as any).Reactotron.error(
          `${error.response.status} ${error.config?.url}`,
          error.response.data
        );
      }
    } else if (error.request) {
      console.error('📋 Sem resposta do servidor');

      // Log no Reactotron
      if (__DEV__ && (global as any).Reactotron) {
        (global as any).Reactotron.error('Sem resposta do servidor', {
          url: error.config?.url,
          timeout: error.code === 'ECONNABORTED',
        });
      }

      // Monitorar requisição que falhou (mesmo sem resposta)
      const startTime = (error.config as any)?.metadata?.startTime;
      const duration = startTime ? Date.now() - startTime : undefined;
      
      networkMonitor.recordRequest(
        error.config?.url || '',
        error.config?.method || 'GET',
        error.config?.data,
        undefined,
        undefined,
        duration
      ).catch(err => console.error('Erro ao registrar requisição:', err));
    }

    return Promise.reject(error);
  }
);

// Interceptor para adicionar token
let authToken: string | null = null;

export const setAuthToken = (token: string | null) => {
  authToken = token;
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
  }
};

// ============= GraphQL Queries =============

export interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  age?: number;
  role: 'admin' | 'user';
}

export interface LoginResponse {
  accessToken?: string;
  access_token?: string; // Backend retorna snake_case
  tokenType?: string;
  token_type?: string; // Backend retorna snake_case
  user?: User;
}

export interface RegisterData {
  name: string;
  email: string;
  username: string;
  password: string;
  age?: number;
}

// ============= REST API - Autenticação =============

/**
 * Fazer login na API
 */
export const login = async (username: string, password: string): Promise<LoginResponse> => {
  try {
    console.log('🔑 Tentando fazer login com:', { username, apiUrl: REST_ENDPOINT });

    const response = await apiClient.post(`/auth/login`, {
      username,
      password,
    });

    console.log('✅ Login bem-sucedido!');

    // Tratar tanto camelCase quanto snake_case
    const token = response.data.access_token || response.data.accessToken;
    if (token) {
      setAuthToken(token);
    }

    return response.data;
  } catch (error: any) {
    console.error('❌ Erro no login:', error.response?.data || error.message);

    // Mensagem de erro mais descritiva
    let errorMessage = 'Erro ao fazer login';

    if (error.code === 'ECONNABORTED') {
      errorMessage = 'Tempo de conexão esgotado. Verifique sua internet.';
    } else if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
      if (__DEV__) {
        errorMessage = `Não foi possível conectar ao servidor.\n\nVerifique se:\n• Você está na mesma rede Wi-Fi que o servidor\n• O servidor está rodando em ${API_URL}\n• O firewall não está bloqueando a conexão`;
      } else {
        errorMessage = `Não foi possível conectar ao servidor.\n\nVerifique se:\n• Você tem conexão com a internet\n• O servidor está acessível em ${API_URL}\n• Tente novamente em alguns instantes`;
      }
    } else if (error.response?.status === 401) {
      errorMessage = 'Usuário ou senha incorretos';
    } else if (error.response?.status >= 500) {
      errorMessage = 'Erro no servidor. Tente novamente.';
    } else if (error.response?.data?.detail) {
      errorMessage = error.response.data.detail;
    }

    throw new Error(errorMessage);
  }
};

/**
 * Registrar novo usuário via GraphQL
 */
export const register = async (data: RegisterData): Promise<LoginResponse> => {
  try {
    console.log('📝 Tentando registrar usuário:', { email: data.email, apiUrl: GRAPHQL_ENDPOINT });

    const mutation = `
      mutation Register($input: RegisterInput!) {
        register(input: $input) {
          accessToken
          tokenType
          user {
            id
            name
            email
            username
            role
            isActive
          }
        }
      }
    `;

    const variables = {
      input: {
        name: data.name,
        email: data.email,
        username: data.username || data.email.split('@')[0], // Usar email como username se não fornecido
        password: data.password,
        age: data.age || 25,
        role: 'USER' // Será convertido para enum UserRole.USER no backend
      }
    };

    const response = await apiClient.post(GRAPHQL_ENDPOINT, {
      query: mutation,
      variables
    });

    if (response.data.errors) {
      throw new Error(response.data.errors[0].message);
    }

    console.log('✅ Registro bem-sucedido!');
    
    const result = response.data.data.register;
    if (result.accessToken) {
      setAuthToken(result.accessToken);
    }

    return result;
  } catch (error: any) {
    console.error('❌ Erro no registro:', error.response?.data || error.message);
    
    let errorMessage = 'Erro ao registrar usuário';
    
    if (error.response?.data?.errors) {
      errorMessage = error.response.data.errors[0].message;
    } else if (error.response?.data?.detail) {
      errorMessage = error.response.data.detail;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
};

/**
 * Obter dados do usuário atual
 */
export const getCurrentUser = async (): Promise<User> => {
  try {
    // Verificar se o token está configurado
    if (!authToken) {
      // Tentar carregar do AsyncStorage
      const AsyncStorage = require('@react-native-async-storage/async-storage').default;
      const storedToken = await AsyncStorage.getItem('@Dover:token');
      if (storedToken) {
        setAuthToken(storedToken);
      } else {
        throw new Error('Token não encontrado. Faça login novamente.');
      }
    }

    const response = await apiClient.get(`${REST_ENDPOINT}/me`);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao obter usuário:', error.response?.data || error.message);
    
    // Se o erro for 401 (não autorizado), pode ser token expirado
    if (error.response?.status === 401) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }
    
    throw new Error('Erro ao obter dados do usuário');
  }
};

// ============= GraphQL API =============

/**
 * Executar query GraphQL
 */
const graphqlQuery = async (query: string, variables?: any) => {
  try {
    const response = await apiClient.post(GRAPHQL_ENDPOINT, {
      query,
      variables,
    });

    if (response.data.errors) {
      throw new Error(response.data.errors[0].message);
    }

    return response.data.data;
  } catch (error: any) {
    console.error('Erro GraphQL:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Listar usuários
 */
export const getUsers = async (): Promise<{ success: boolean; data?: any[]; error?: string }> => {
  try {
    const query = `
      query {
        users {
          id
          name
          email
          age
        }
      }
    `;

    const data = await graphqlQuery(query);
    return { success: true, data: data.users };
  } catch (error: any) {
    console.error('Erro ao buscar usuários:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Obter usuário por ID
 */
export const getUserById = async (id: string): Promise<User> => {
  const query = `
    query GetUser($id: ID!) {
      user(id: $id) {
        id
        name
        email
        username
        age
        role
      }
    }
  `;

  const data = await graphqlQuery(query, { id });
  return data.user;
};

/**
 * Listar pedidos
 */
export const getOrders = async (): Promise<{ success: boolean; data?: any[]; error?: string }> => {
  try {
    const query = `
      query GetOrders($pagination: PaginationInput) {
        orders(pagination: $pagination) {
          items {
            id
            numeroPedido
            status
            totalAmount
            userId
            products {
              produto
              preco
              quantidade
            }
            enderecoEntrega {
              rua
              cidade
              estado
              cep
            }
            createdAt
            updatedAt
          }
          pagination {
            total
            page
            perPage
            totalPages
          }
        }
      }
    `;

    // Buscar todos os pedidos (aumentar per_page para pegar todos)
    const variables = {
      pagination: {
        page: 1,
        perPage: 1000
      }
    };

    const data = await graphqlQuery(query, variables);
    // Extrair items da estrutura paginada
    return { success: true, data: data?.orders?.items || [] };
  } catch (error: any) {
    console.error('Erro ao buscar pedidos:', error);
    return { success: false, error: error.message };
  }
};

// ============= Health Check =============

/**
 * Verificar se API está acessível
 */
export const checkHealth = async (): Promise<boolean> => {
  try {
    const response = await apiClient.get('/health');
    return response.status === 200;
  } catch (error) {
    console.error('API não acessível:', error);
    return false;
  }
};

/**
 * Obter dados do dashboard via GraphQL e REST
 * Busca todos os dados necessários: pedidos, produtos, lojas, estoque e usuários
 */
export const getDashboardData = async (): Promise<{ success: boolean; data?: any; error?: string }> => {
  try {
    console.log('📊 [getDashboardData] Iniciando busca de dados do dashboard...');
    
    // Buscar todos os dados em paralelo
    const [ordersData, produtosData, lojasData, estoqueData, usuariosData] = await Promise.all([
      // 1. Buscar pedidos via GraphQL
      (async () => {
        try {
          const ordersQuery = `
            query GetOrders($pagination: PaginationInput) {
              orders(pagination: $pagination) {
                items {
                  id
                  numeroPedido
                  status
                  totalAmount
                  products {
                    produto
                    preco
                    quantidade
                  }
                  enderecoEntrega {
                    cidade
                    estado
                  }
                }
                pagination {
                  total
                }
              }
            }
          `;
          const variables = { pagination: { page: 1, perPage: 1000 } };
          const data = await graphqlQuery(ordersQuery, variables);
          return data?.orders?.items || [];
        } catch (error) {
          console.warn('⚠️ Erro ao buscar pedidos:', error);
          return [];
        }
      })(),
      
      // 2. Buscar produtos via REST
      getProdutos().catch(() => []),
      
      // 3. Buscar lojas via GraphQL
      getLojas().catch(() => []),
      
      // 4. Buscar estoque via REST
      getEstoque().catch(() => []),
      
      // 5. Buscar usuários via GraphQL
      (async () => {
        try {
          const usersQuery = `
            query GetUsers($pagination: PaginationInput) {
              users(pagination: $pagination) {
                items {
                  id
                }
                pagination {
                  total
                }
              }
            }
          `;
          const variables = { pagination: { page: 1, perPage: 1000 } };
          const data = await graphqlQuery(usersQuery, variables);
          return data?.users?.pagination?.total || data?.users?.items?.length || 0;
        } catch (error) {
          console.warn('⚠️ Erro ao buscar usuários:', error);
          return 0;
        }
      })()
    ]);
    
    const orders = ordersData || [];
    const produtos = produtosData || [];
    const lojas = lojasData || [];
    const estoque = estoqueData || [];
    const totalUsuarios = typeof usuariosData === 'number' ? usuariosData : (usuariosData?.length || 0);
    
    console.log('📊 [getDashboardData] Dados recebidos:', {
      pedidos: orders.length,
      produtos: produtos.length,
      lojas: lojas.length,
      estoque: estoque.length,
      usuarios: totalUsuarios
    });
    
    // Log detalhado para debug
    if (estoque.length > 0) {
      console.log('📦 [getDashboardData] Primeiro item de estoque:', estoque[0]);
    }
    if (orders.length > 0) {
      console.log('📋 [getDashboardData] Status dos pedidos:', orders.map((o: any) => o.status));
    }
    
    // Calcular métricas
    const total_pedidos = orders.length;
    const total_produtos = produtos.length;
    const total_lojas = lojas.length;
    
    // Estoque: o endpoint retorna campo "quantity", não "quantidade"
    const total_estoque = estoque.reduce((sum: number, item: any) => {
      const qty = item.quantity || item.quantidade || item.stock || 0;
      return sum + qty;
    }, 0);
    
    const total_usuarios = totalUsuarios;
    
    // Pedidos pendentes: verificar múltiplos formatos de status
    const pedidos_pendentes = orders.filter((order: any) => {
      const status = String(order.status || '').toLowerCase().trim();
      return status === 'pendente' || 
             status === 'pending' || 
             status === 'p' ||
             status === 'aguardando' ||
             status === 'em_aberto' ||
             status === 'em aberto' ||
             status === 'aberto';
    }).length;
    
    // Produtos com baixo estoque: verificar campo quantity ou stock
    const produtos_baixo_estoque = estoque.filter((item: any) => {
      const quantidade = item.quantity || item.quantidade || item.stock || 0;
      const estoqueMinimo = item.estoque_minimo || item.min_stock || item.minStock || 10;
      return quantidade < estoqueMinimo;
    }).length;
    
    console.log('📊 [getDashboardData] Métricas calculadas:', {
      total_pedidos,
      total_produtos,
      total_lojas,
      total_estoque,
      total_usuarios,
      pedidos_pendentes,
      produtos_baixo_estoque
    });
    
    const dashboardData = {
      metrics: {
        total_pedidos,
        total_produtos,
        total_lojas,
        total_estoque,
        total_usuarios,
        pedidos_pendentes,
        produtos_baixo_estoque,
        status_conexao: 'online'
      },
      last_updated: new Date().toISOString()
    };
    
    console.log('✅ [getDashboardData] Métricas calculadas:', dashboardData.metrics);
    
    return { success: true, data: dashboardData };
  } catch (error: any) {
    console.error('❌ Erro ao buscar dados do dashboard:', error);
    return { success: false, error: error.message };
  }
};

// ============= DASHBOARD API - Dados do MongoDB =============

/**
 * CRUD de Pedidos
 */

export interface OrderData {
  idUsuario: string;
  status: string;
  itens: Array<{
    nomeProduto: string;
    quantidade: number;
    precoUnitario: number;
  }>;
  enderecoEntrega: {
    rua: string;
    cidade: string;
    estado: string;
    cep: string;
  };
}

/**
 * Buscar pedidos do MongoDB
 */
export const getPedidos = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/pedidos');
    return response.data || [];
  } catch (error: any) {
    console.error('Erro ao buscar pedidos:', error);
    return [];
  }
};

/**
 * Criar novo pedido
 */
export const createPedido = async (orderData: OrderData): Promise<any> => {
  try {
    console.log('📦 [createPedido] Enviando dados:', JSON.stringify(orderData, null, 2));
    const response = await apiClient.post('/api/pedidos', orderData);
    console.log('✅ [createPedido] Pedido criado com sucesso:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ [createPedido] Erro ao criar pedido:', error);
    
    // Capturar mensagens de validação da API
    if (error.response?.data) {
      const apiError = error.response.data;
      
      // Se a API retornar detalhes de validação, incluir na mensagem
      if (apiError.detail) {
        // Se for um array de erros de validação
        if (Array.isArray(apiError.detail)) {
          const validationErrors = apiError.detail
            .map((err: any) => err.msg || err.message || JSON.stringify(err))
            .join('\n');
          error.message = validationErrors;
        } else if (typeof apiError.detail === 'string') {
          error.message = apiError.detail;
        }
      } else if (apiError.message) {
        error.message = apiError.message;
      }
    }
    
    throw error;
  }
};

/**
 * Atualizar pedido existente
 */
export const updatePedido = async (pedidoId: string, orderData: Partial<OrderData>): Promise<any> => {
  try {
    console.log('📦 [updatePedido] Atualizando pedido:', pedidoId, JSON.stringify(orderData, null, 2));
    const response = await apiClient.put(`/api/pedidos/${pedidoId}`, orderData);
    console.log('✅ [updatePedido] Pedido atualizado com sucesso:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ [updatePedido] Erro ao atualizar pedido:', error);
    
    // Capturar mensagens de validação da API
    if (error.response?.data) {
      const apiError = error.response.data;
      
      // Se a API retornar detalhes de validação, incluir na mensagem
      if (apiError.detail) {
        // Se for um array de erros de validação
        if (Array.isArray(apiError.detail)) {
          const validationErrors = apiError.detail
            .map((err: any) => err.msg || err.message || JSON.stringify(err))
            .join('\n');
          error.message = validationErrors;
        } else if (typeof apiError.detail === 'string') {
          error.message = apiError.detail;
        }
      } else if (apiError.message) {
        error.message = apiError.message;
      }
    }
    
    throw error;
  }
};

/**
 * Deletar pedido
 */
export const deletePedido = async (pedidoId: string): Promise<any> => {
  try {
    const response = await apiClient.delete(`/api/pedidos/${pedidoId}`);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao deletar pedido:', error);
    throw error;
  }
};

/**
 * Buscar produtos do MongoDB
 */
export const getProdutos = async (): Promise<any[]> => {
  try {
    const response = await apiClient.get('/api/produtos');
    return response.data || [];
  } catch (error: any) {
    console.error('Erro ao buscar produtos:', error);
    return [];
  }
};

/**
 * CRUD de Lojas
 */

export interface StoreData {
  name: string;
  cep: string;
  rua: string;
  numero: string;
  cidade: string;
  estado: string;
}

/**
 * Buscar lojas do MongoDB via GraphQL com geocodificação
 */
export const getLojas = async (): Promise<any[]> => {
  try {
    const query = `
      query GetStores($pagination: PaginationInput) {
        stores(pagination: $pagination) {
          items {
            id
            name
            cep
            rua
            numero
            cidade
            estado
            createdAt
            updatedAt
          }
          pagination {
            total
            page
            perPage
            totalPages
          }
        }
      }
    `;

    // Buscar todas as lojas (aumentar per_page para pegar todas)
    const variables = {
      pagination: {
        page: 1,
        perPage: 100
      }
    };

    const data = await graphqlQuery(query, variables);

    // Extrair items da estrutura paginada
    const stores = data.stores?.items || [];

    console.log(`📊 Total de lojas encontradas: ${stores.length}`);

    if (stores.length === 0) {
      console.warn('⚠️  Nenhuma loja encontrada!');
      return [];
    }

    // Log das lojas antes da geocodificação
    stores.forEach((store: any, i: number) => {
      console.log(`📍 ${i + 1}. ${store.name} - ${store.rua}, ${store.cidade}/${store.estado} - CEP: ${store.cep}`);
    });

    // Geocodificar cada loja
    console.log('\n🌍 Iniciando geocodificação...\n');

    const geocodingModule = await import('./geocoding');
    const { geocodeWithFallback } = geocodingModule;

    const storesWithCoords = await Promise.all(
      stores.map(async (store: any, index: number) => {
        console.log(`🔄 [${index + 1}/${stores.length}] Geocodificando: ${store.name}`);

        const coordinates = await geocodeWithFallback(
          store.rua || '',
          store.cidade || '',
          store.estado || '',
          store.cep
        );

        console.log(`   ✅ Coordenadas: ${coordinates.lat}, ${coordinates.lng}`);

        return {
          id: store.id,
          name: store.name,
          address: `${store.rua}${store.numero ? ', ' + store.numero : ''}`,
          city: store.cidade,
          state: store.estado,
          cep: store.cep,
          status: 'ativa',
          coordinates
        };
      })
    );

    console.log('\n✅ Geocodificação completa!');
    return storesWithCoords;
  } catch (error: any) {
    console.error('Erro ao buscar lojas:', error);
    return [];
  }
};

/**
 * Criar nova loja via GraphQL
 */
export const createLoja = async (storeData: StoreData | { input: StoreData }): Promise<any> => {
  try {
    const mutation = `
      mutation CreateStore($input: StoreInputType!) {
        createStore(input: $input) {
          id
          name
          cep
          rua
          numero
          cidade
          estado
        }
      }
    `;

    // Se já vier com wrapper 'input', usar diretamente; senão, criar wrapper
    const variables = (storeData as any).input 
      ? storeData 
      : { input: storeData };

    const data = await graphqlQuery(mutation, variables);
    return data.createStore;
  } catch (error: any) {
    console.error('Erro ao criar loja:', error);
    throw error;
  }
};

/**
 * Atualizar loja existente via GraphQL
 */
export const updateLoja = async (lojaId: string, storeData: Partial<StoreData> | { input: Partial<StoreData> }): Promise<any> => {
  try {
    const mutation = `
      mutation UpdateStore($id: String!, $input: StoreInputType!) {
        updateStore(id: $id, input: $input) {
          id
          name
          cep
          rua
          numero
          cidade
          estado
        }
      }
    `;

    // Se já vier com wrapper 'input', usar diretamente; senão, criar wrapper
    const inputData = (storeData as any).input 
      ? (storeData as any).input 
      : storeData;

    const variables = {
      id: lojaId,
      input: inputData
    };

    const data = await graphqlQuery(mutation, variables);
    return data.updateStore;
  } catch (error: any) {
    console.error('Erro ao atualizar loja:', error);
    throw error;
  }
};

/**
 * Deletar loja via GraphQL
 */
export const deleteLoja = async (lojaId: string): Promise<any> => {
  try {
    const mutation = `
      mutation DeleteStore($id: String!) {
        deleteStore(id: $id)
      }
    `;

    const variables = {
      id: lojaId
    };

    const data = await graphqlQuery(mutation, variables);
    return data.deleteStore;
  } catch (error: any) {
    console.error('Erro ao deletar loja:', error);
    throw error;
  }
};

/**
 * Buscar estoque do MongoDB
 */
export const getEstoque = async (): Promise<any[]> => {
  try {
    console.log('📦 [getEstoque] Buscando estoque...');
    const response = await apiClient.get('/api/estoque');
    const data = response.data || [];
    console.log(`📦 [getEstoque] ${data.length} itens de estoque encontrados`);
    if (data.length > 0) {
      console.log('📦 [getEstoque] Primeiro item:', data[0]);
    }
    return data;
  } catch (error: any) {
    console.error('❌ Erro ao buscar estoque:', error);
    console.error('❌ Detalhes do erro:', error.response?.data || error.message);
    return [];
  }
};

/**
 * CRUD de Usuários
 */

export interface UserData {
  name: string;
  email: string;
  username: string;
  password?: string;
  age?: number;
  role?: 'admin' | 'user';
  is_active?: boolean;
}

/**
 * Buscar usuários via GraphQL
 */
export const getUsuarios = async (): Promise<any[]> => {
  try {
    console.log('🔍 [getUsuarios] Iniciando busca de usuários...');
    
    // Buscar todos os usuários com paginação (até 1000 usuários)
    const query = `
      query GetUsers($pagination: PaginationInput) {
        users(pagination: $pagination) {
          items {
            id
            name
            email
            username
            age
            role
            isActive
            createdAt
          }
          pagination {
            total
            page
            perPage
            totalPages
          }
        }
      }
    `;

    const variables = {
      pagination: {
        page: 1,
        perPage: 1000  // Buscar até 1000 usuários
      }
    };

    const data = await graphqlQuery(query, variables);
    
    console.log('📦 [getUsuarios] Resposta recebida:', data);
    
    // A estrutura retornada é { users: { items: [...], pagination: {...} } }
    const users = data?.users?.items || [];
    
    console.log(`✅ [getUsuarios] ${users.length} usuários encontrados`);
    
    // Mapear campos de camelCase para snake_case para compatibilidade
    const mappedUsers = users.map((user: any) => ({
      ...user,
      is_active: user.isActive,
      created_at: user.createdAt,
      updated_at: user.updatedAt,
    }));
    
    if (mappedUsers.length > 0) {
      mappedUsers.forEach((user: any, i: number) => {
        console.log(`   ${i + 1}. ${user.name} (${user.email}) - ${user.role}`);
      });
    } else {
      console.warn('⚠️  [getUsuarios] Nenhum usuário encontrado');
    }
    
    return mappedUsers;
  } catch (error: any) {
    console.error('❌ [getUsuarios] Erro ao buscar usuários:', error);
    console.error('📋 [getUsuarios] Detalhes do erro:', error.message);
    if (error.response) {
      console.error('📋 [getUsuarios] Resposta do servidor:', error.response.data);
    }
    return [];
  }
};

/**
 * Criar novo usuário via GraphQL
 */
export const createUsuario = async (userData: UserData): Promise<any> => {
  try {
    const mutation = `
      mutation CreateUser($input: UserInputType!) {
        createUser(input: $input) {
          id
          name
          email
          age
          role
          isActive
          createdAt
        }
      }
    `;

    const variables = {
      input: {
        name: userData.name,
        email: userData.email,
        age: userData.age || 25,
      }
    };

    const data = await graphqlQuery(mutation, variables);
    const user = data.createUser;
    
    // Mapear campos de camelCase para snake_case
    return {
      ...user,
      is_active: user.isActive,
      created_at: user.createdAt,
    };
  } catch (error: any) {
    console.error('Erro ao criar usuário:', error);
    throw error;
  }
};

/**
 * Atualizar usuário existente via GraphQL
 */
export const updateUsuario = async (usuarioId: string, userData: Partial<UserData>): Promise<any> => {
  try {
    const mutation = `
      mutation UpdateUser($id: String!, $input: UserInputType!) {
        updateUser(id: $id, input: $input) {
          id
          name
          email
          age
          role
          isActive
          updatedAt
        }
      }
    `;

    // Construir input dinamicamente incluindo apenas campos fornecidos
    // IMPORTANTE: O backend espera snake_case (is_active), não camelCase (isActive)
    const input: any = {};
    if (userData.name !== undefined) input.name = userData.name;
    if (userData.email !== undefined) input.email = userData.email;
    if (userData.age !== undefined) input.age = userData.age;
    if (userData.is_active !== undefined) input.is_active = userData.is_active;

    const variables = {
      id: usuarioId,
      input
    };

    console.log('📤 Atualizando usuário:', usuarioId, 'com dados:', input);

    const data = await graphqlQuery(mutation, variables);
    const user = data.updateUser;

    // Mapear campos de camelCase para snake_case
    return {
      ...user,
      is_active: user.isActive,
      updated_at: user.updatedAt,
    };
  } catch (error: any) {
    console.error('Erro ao atualizar usuário:', error);
    throw error;
  }
};

/**
 * Alterar senha do usuário
 */
export const changePassword = async (userId: string, currentPassword: string, newPassword: string): Promise<boolean> => {
  try {
    const mutation = `
      mutation ChangePassword($userId: ID!, $currentPassword: String!, $newPassword: String!) {
        changePassword(userId: $userId, currentPassword: $currentPassword, newPassword: $newPassword)
      }
    `;

    const variables = {
      userId,
      currentPassword,
      newPassword,
    };

    const data = await graphqlQuery(mutation, variables);
    return data.changePassword || true;
  } catch (error: any) {
    console.error('Erro ao alterar senha:', error);

    // Se o backend não tem mutation de changePassword, tentar REST
    try {
      const response = await apiClient.post('/auth/change-password', {
        userId,
        currentPassword,
        newPassword,
      });
      return response.data.success || true;
    } catch (restError: any) {
      console.error('Erro ao alterar senha via REST:', restError);
      throw new Error(restError.response?.data?.message || 'Falha ao alterar senha');
    }
  }
};

/**
 * Alternar status do usuário (ativar/desativar) via REST API
 * Requer permissão de ADMIN
 */
export const toggleUserStatus = async (usuarioId: string): Promise<any> => {
  try {
    console.log('🔄 [toggleUserStatus] Alternando status do usuário:', usuarioId);
    const response = await apiClient.put(`${REST_ENDPOINT}/users/${usuarioId}/toggle-status`);
    console.log('✅ [toggleUserStatus] Status alterado com sucesso:', response.data);
    return response.data;
  } catch (error: any) {
    console.error('❌ [toggleUserStatus] Erro ao alternar status:', error);
    
    // Tratar erros específicos
    if (error.response?.status === 403) {
      throw new Error('Apenas administradores podem alterar o status de usuários');
    } else if (error.response?.status === 404) {
      throw new Error('Usuário não encontrado');
    } else if (error.response?.data?.detail) {
      throw new Error(error.response.data.detail);
    }
    
    throw error;
  }
};

/**
 * Deletar usuário via GraphQL
 */
export const deleteUsuario = async (usuarioId: string): Promise<any> => {
  try {
    const mutation = `
      mutation DeleteUser($id: String!) {
        deleteUser(id: $id)
      }
    `;

    const variables = {
      id: usuarioId
    };

    const data = await graphqlQuery(mutation, variables);
    return data.deleteUser;
  } catch (error: any) {
    console.error('Erro ao deletar usuário:', error);
    throw error;
  }
};

/**
 * Exportar todos os dados do usuário atual
 */
export const exportUserData = async (userFromContext?: User): Promise<any> => {
  try {
    // Tentar buscar dados completos do usuário via API, mas usar dados do contexto como fallback
    let user: User;
    try {
      user = await getCurrentUser();
    } catch (error) {
      console.warn('Erro ao buscar usuário via API, usando dados do contexto:', error);
      // Se falhar, usar dados do contexto (que já estão armazenados)
      if (userFromContext) {
        user = userFromContext;
      } else {
        throw new Error('Não foi possível obter dados do usuário. Faça login novamente.');
      }
    }
    
    // Buscar pedidos do usuário usando GraphQL
    const ordersQuery = `
      query GetUserOrders($userId: ID!) {
        orders(filter: { user_id: $userId }, pagination: { page: 1, per_page: 1000 }) {
          items {
            id
            numeroPedido
            status
            totalAmount
            total_amount
            products {
              produto
              preco
              quantidade
            }
            createdAt
            created_at
          }
          pagination {
            total
            total_pages
          }
        }
      }
    `;

    let orders: any[] = [];
    try {
      console.log('📤 Buscando pedidos do usuário:', user.id);
      const ordersData = await graphqlQuery(ordersQuery, { userId: user.id });
      console.log('✅ Dados de pedidos recebidos:', ordersData);
      
      if (ordersData && ordersData.orders) {
        orders = ordersData.orders.items || [];
        console.log(`✅ ${orders.length} pedidos encontrados para o usuário`);
      } else {
        console.warn('⚠️ Nenhum dado de pedidos retornado');
      }
    } catch (error: any) {
      console.error('❌ Erro ao buscar pedidos:', error);
      console.error('Detalhes do erro:', error.message || error);
      // Continuar mesmo sem pedidos, mas logar o erro
      orders = [];
    }

    // Compilar todos os dados
    const exportData = {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        username: user.username || user.email,
        role: user.role,
        createdAt: (user as any).created_at || new Date().toISOString(),
      },
      orders: orders,
      exportDate: new Date().toISOString(),
    };

    return exportData;
  } catch (error: any) {
    console.error('Erro ao exportar dados do usuário:', error);
    throw error;
  }
};

/**
 * Deletar conta do usuário atual
 */
export const deleteCurrentUserAccount = async (userId: string): Promise<boolean> => {
  try {
    return await deleteUsuario(userId);
  } catch (error: any) {
    console.error('Erro ao deletar conta do usuário:', error);
    throw error;
  }
};

/**
 * CRUD de Produtos
 */

export interface ProductData {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
}

/**
 * Criar novo produto
 */
export const createProduct = async (productData: ProductData): Promise<any> => {
  try {
    const response = await apiClient.post('/api/produtos', productData);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao criar produto:', error);
    throw error;
  }
};

/**
 * Atualizar produto existente
 */
export const updateProduct = async (productId: string, productData: Partial<ProductData>): Promise<any> => {
  try {
    const response = await apiClient.put(`/api/produtos/${productId}`, productData);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao atualizar produto:', error);
    throw error;
  }
};

/**
 * Deletar produto
 */
export const deleteProduct = async (productId: string): Promise<any> => {
  try {
    const response = await apiClient.delete(`/api/produtos/${productId}`);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao deletar produto:', error);
    throw error;
  }
};

/**
 * CRUD de Estoque
 */

export interface StockData {
  quantity: number;
}

export interface StockAdjustment {
  product_id: string;
  quantity: number;
  operation: 'add' | 'subtract' | 'set';
}

/**
 * Atualizar estoque de produto
 */
export const updateStock = async (productId: string, stockData: StockData): Promise<any> => {
  try {
    const response = await apiClient.put(`/api/estoque/${productId}`, stockData);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao atualizar estoque:', error);
    throw error;
  }
};

/**
 * Ajustar estoque de produto
 */
export const adjustStock = async (adjustmentData: StockAdjustment): Promise<any> => {
  try {
    const response = await apiClient.post('/api/estoque/ajuste', adjustmentData);
    return response.data;
  } catch (error: any) {
    console.error('Erro ao ajustar estoque:', error);
    throw error;
  }
};

export default {
  login,
  register,
  getCurrentUser,
  getUsers,
  getUserById,
  getOrders,
  getDashboardData,
  getPedidos,
  getProdutos,
  getLojas,
  getEstoque,
  getUsuarios,
  checkHealth,
  setAuthToken,
  changePassword,
  exportUserData,
  deleteCurrentUserAccount,
  // CRUD Pedidos
  createPedido,
  updatePedido,
  deletePedido,
  // CRUD Lojas
  createLoja,
  updateLoja,
  deleteLoja,
  // CRUD Usuários
  createUsuario,
  updateUsuario,
  toggleUserStatus,
  deleteUsuario,
  // CRUD Produtos
  createProduct,
  updateProduct,
  deleteProduct,
  // CRUD Estoque
  updateStock,
  adjustStock,
};
