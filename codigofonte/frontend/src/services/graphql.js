// Configuração do endpoint da API GraphQL
import { API_BASE_URL, GRAPHQL_ENDPOINT } from '../config/api';

/**
 * Helper para adicionar o token de autenticação aos cabeçalhos.
 */
const getAuthHeaders = () => {
  const headers = { 'Content-Type': 'application/json' };
  const token = localStorage.getItem('authToken');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

// =================================================================
// FUNÇÃO HELPER "INTELIGENTE" (CORRIGIDA)
// =================================================================

/**
 * Função "Inteligente" para extrair e validar dados de input.
 */
const getGQLInput = (data, requiredFields = []) => {
  // 1. Desembrulha o objeto se ele vier como { input: ... }
  const rawData = data && typeof data === 'object' && data.input ? data.input : data;

  // 2. Validação básica
  if (!rawData || typeof rawData !== 'object') {
    throw new Error('Dados de input inválidos.');
  }

  // 3. Checa campos obrigatórios
  for (const field of requiredFields) {
    // Permite '0' ou valores falsy como descrição vazia '', mas não null/undefined
    if (rawData[field] === null || rawData[field] === undefined || (typeof rawData[field] === 'string' && rawData[field].trim() === '' && field !== 'description')) { // Permite descrição vazia
         throw new Error(`O campo "${field}" é obrigatório.`);
    }
  }

  // 4. Converte campos numéricos (se existirem) e valida
  const parsedData = { ...rawData };
  if (parsedData.price !== undefined && parsedData.price !== null) {
     const priceValue = String(parsedData.price).trim();
     if (priceValue === '') {
         throw new Error('O campo "Preço" é obrigatório.');
     }
     parsedData.price = parseFloat(priceValue);
     if (isNaN(parsedData.price) || parsedData.price < 0) {
      throw new Error('O campo "Preço" deve ser um número positivo.');
     }
  } else if (requiredFields.includes('price')) {
     throw new Error('O campo "Preço" é obrigatório.');
  }

  if (parsedData.stock !== undefined && parsedData.stock !== null) {
      const stockValue = String(parsedData.stock).trim();
      if (stockValue === '') {
          throw new Error('O campo "Estoque" é obrigatório.');
      }
     parsedData.stock = parseInt(stockValue, 10);
     if (isNaN(parsedData.stock) || parsedData.stock < 0) {
      throw new Error('O campo "Estoque" deve ser um número positivo ou zero.');
     }
  } else if (requiredFields.includes('stock')) {
      throw new Error('O campo "Estoque" é obrigatório.');
  }

  // Campos de Loja
  if (parsedData.cep !== undefined && parsedData.cep !== null) {
     const cepValue = String(parsedData.cep).replace(/\D/g, ''); // Limpa CEP
      if (requiredFields.includes('cep') && cepValue.length !== 8) {
          throw new Error('O campo "CEP" deve ter 8 dígitos numéricos.');
      }
     parsedData.cep = cepValue;
  } else if (requiredFields.includes('cep')) {
      throw new Error('O campo "CEP" é obrigatório.');
  }

  // Trata campos opcionais que chegam como '' para serem null
  if (parsedData.numero === '') {
      parsedData.numero = null;
  }
  if (parsedData.age === '' || parsedData.age === undefined) {
      parsedData.age = null;
  }
  
  // (CORREÇÃO) A lógica de 'description' foi movida para as funções
  // createProduct/updateProduct, pois ela é específica deles.
  // Não adiciona 'description' se não existir em rawData.
  if (Object.prototype.hasOwnProperty.call(rawData, 'description')) {
     if (rawData.description === '' || rawData.description === undefined) {
          parsedData.description = null;
     }
  }


  return parsedData;
};


// =================================================================
// QUERIES E FUNÇÕES PARA PEDIDOS (ORDERS)
// =================================================================
const GET_ORDERS_QUERY = `
query GetOrders($filter: OrderFilter, $pagination: PaginationInput) {
  orders(filter: $filter, pagination: $pagination) {
    items {
      id
      numeroPedido
      userId
      status
      totalAmount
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
      page
      perPage
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
`;

// Query sem variáveis para compatibilidade
const GET_ORDERS_SIMPLE_QUERY = `
query GetOrders {
  orders {
    items {
      id
      numeroPedido
      userId
      status
      totalAmount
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
      page
      perPage
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
`;

export const fetchOrders = async (filter = null, pagination = null) => {
  try {
    let query = GET_ORDERS_SIMPLE_QUERY;
    const variables = {};
    let useVariables = false;

    // Se houver filtro ou paginação, usa a query com variáveis
    if (filter || pagination) {
      query = GET_ORDERS_QUERY;
      useVariables = true;
      
      if (filter) {
        variables.filter = filter;
      }
      if (pagination) {
        variables.pagination = {
          page: pagination.page || 1,
          perPage: pagination.perPage || pagination.per_page || 10
        };
      } else {
        // Se não há paginação mas há filtro, usa paginação padrão
        variables.pagination = { page: 1, perPage: 100 };
      }
    }

    // Prepara o body da requisição
    const requestBody = { 
      query: query
    };
    
    // Só adiciona variables se necessário
    if (useVariables && Object.keys(variables).length > 0) {
      requestBody.variables = variables;
    }

    let response;
    try {
      response = await fetch(GRAPHQL_ENDPOINT, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify(requestBody)
      });
    } catch (networkError) {
      // Erro de rede (backend não está rodando ou não acessível)
      console.error('Erro de rede ao conectar com a API:', networkError);
      throw new Error(`Não foi possível conectar com a API em ${GRAPHQL_ENDPOINT}. Verifique se o backend está rodando.`);
    }
    
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Erro desconhecido');
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    const result = await response.json();
    if (result.errors) {
      const errorMessage = result.errors[0]?.message || 'Erro desconhecido no GraphQL';
      console.error('GraphQL errors:', result.errors);
      throw new Error(errorMessage);
    }

    // Processar dados da estrutura paginada
    const ordersData = result.data.orders;
    if (!ordersData || !ordersData.items) {
      return { items: [], pagination: { total: 0, page: 1, perPage: 10, totalPages: 0, hasNext: false, hasPrev: false } };
    }

    // Mapeamento (como no seu arquivo original, mas usando camelCase se necessário)
    const mappedItems = ordersData.items.map(order => ({
      id: order.id,
      numeroPedido: order.numeroPedido || `Pedido #${order.id.slice(-6)}`,
      valor: order.totalAmount ? `R$ ${order.totalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
               : 'R$ 0,00',
      status: order.status || 'Pendente',
      dataPedido: order.createdAt ? new Date(order.createdAt).toLocaleDateString('pt-BR')
                         : new Date().toLocaleDateString('pt-BR'),
      usuario: order.userId || 'Usuário Desconhecido', // userId
      itens: order.products || [],
      enderecoEntrega: order.enderecoEntrega || null,
      products: order.products || [],
      totalAmount: order.totalAmount || 0,
      userId: order.userId,
      storeId: order.storeId
    }));

    return {
      items: mappedItems,
      pagination: ordersData.pagination || { total: mappedItems.length, page: 1, perPage: 10, totalPages: 1, hasNext: false, hasPrev: false }
    };
  } catch (error) {
    console.error('Error fetching orders:', error);
    // Retorna um fallback para não quebrar a UI
    return { 
      items: [{
        id: 'fallback-1',
        numeroPedido: 'Pedido # (Simulado)',
        valor: 'R$ 0,00',
        status: 'Erro de Conexão',
        dataPedido: new Date().toLocaleDateString('pt-BR'),
        usuario: 'Verificar conexão com API',
        totalAmount: 0,
        products: [],
        enderecoEntrega: null
      }],
      pagination: { total: 0, page: 1, perPage: 10, totalPages: 0, hasNext: false, hasPrev: false }
    };
  }
};

// Mutations para Orders
const CREATE_ORDER_MUTATION = `
mutation CreateOrder($input: OrderInputType!) {
  createOrder(input: $input) {
    id
    numeroPedido
    status
  }
}
`;

const UPDATE_ORDER_STATUS_MUTATION = `
mutation UpdateOrderStatus($id: String!, $status: String!) {
  updateOrderStatus(id: $id, status: $status) {
    id
    status
  }
}
`;

const DELETE_ORDER_MUTATION = `
mutation DeleteOrder($id: String!) {
  deleteOrder(id: $id)
}
`;

// Helper para preparar dados de Order
const parseOrderInput = (orderData) => {
  const input = {
    userId: orderData.user_id || null,
    storeId: orderData.store_id || null,
    status: orderData.status || 'pendente',
    products: (orderData.products || []).map(p => ({
      produto_id: p.produto_id || p.id,
      quantidade: parseInt(p.quantidade || 1, 10)
    })),
    enderecoEntrega: orderData.enderecoEntrega || null
  };

  // Validações básicas
  if (!input.userId) {
    throw new Error('O campo "Usuário" é obrigatório.');
  }
  if (!input.storeId) {
    throw new Error('O campo "Loja" é obrigatório.');
  }
  if (!input.products || input.products.length === 0) {
    throw new Error('É necessário adicionar pelo menos um produto.');
  }

  return input;
};

export const createOrder = async (orderData) => {
  try {
    const input = parseOrderInput(orderData);
    
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: CREATE_ORDER_MUTATION, variables: { input } })
    });
    
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    
    return result.data.createOrder;
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
};

export const updateOrderStatus = async (orderId, newStatus) => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ 
        query: UPDATE_ORDER_STATUS_MUTATION, 
        variables: { id: orderId, status: newStatus } 
      })
    });
    
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    
    return result.data.updateOrderStatus;
  } catch (error) {
    console.error('Error updating order status:', error);
    throw error;
  }
};

export const deleteOrder = async (id) => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: DELETE_ORDER_MUTATION, variables: { id } })
    });
    
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    
    return result.data.deleteOrder;
  } catch (error) {
    console.error('Error deleting order:', error);
    throw error;
  }
};


// =================================================================
// QUERIES E FUNÇÕES PARA PRODUTOS (PRODUCTS)
// =================================================================
const GET_PRODUCTS_QUERY = `
query GetProducts($filter: ProductFilter, $pagination: PaginationInput) {
  products(filter: $filter, pagination: $pagination) {
    items {
      id
      name
      description
      price
      category
      stock
      createdAt
      updatedAt
    }
    pagination {
      page
      perPage
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
`;

const CREATE_PRODUCT_MUTATION = `
mutation CreateProduct($input: ProductInputType!) {
  createProduct(input: $input) {
    id
    name
  }
}
`;

const DELETE_PRODUCT_MUTATION = `
mutation DeleteProduct($id: String!) {
  deleteProduct(id: $id)
}
`;

const UPDATE_PRODUCT_MUTATION = `
mutation UpdateProduct($id: String!, $input: ProductInputType!) {
  updateProduct(id: $id, input: $input) {
    id
    name
    stock
  }
}
`;

// ====================================================================
// CORREÇÃO APLICADA AQUI
// ====================================================================
export const fetchProducts = async (filter = null, pagination = null) => {
  try {
    // 1. Prepara as variáveis de paginação
    const variables = { filter };
    if (pagination) {
      variables.pagination = {
        page: pagination.page,
        perPage: pagination.per_page || pagination.perPage || 10
      };
    } else {
      variables.pagination = { page: 1, perPage: 10 };
    }

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      // 2. Envia a query E as variáveis
      body: JSON.stringify({ 
        query: GET_PRODUCTS_QUERY,
        variables: variables 
      })
    });
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }

    const productsData = result.data.products;
    if (!productsData) {
      // Retorna estrutura paginada vazia se não houver dados
      return { items: [], pagination: { total: 0, page: 1, perPage: 10, totalPages: 0, hasNext: false, hasPrev: false } };
    }

    // 3. Retorna o OBJETO INTEIRO (items + pagination)
    return productsData;
  } catch (error) {
    console.error('Error fetching products:', error);
    throw error;
  }
};
// ====================================================================
// FIM DA CORREÇÃO
// ====================================================================


// Helper específico para Produtos (Refatorado)
const parseProductInput = (productData, requiredFields) => {
    // 1. Validação genérica
    const input = getGQLInput(productData, requiredFields);

    // 2. Lógica Específica de Produto
    const priceValue = String(input.price).trim();
    if (priceValue === '') throw new Error('O campo "Preço" é obrigatório.');
    input.price = parseFloat(priceValue);
    if (isNaN(input.price) || input.price < 0) {
      throw new Error('O campo "Preço" deve ser um número positivo.');
    }
    
    const stockValue = String(input.stock).trim();
    if (stockValue === '') throw new Error('O campo "Estoque" é obrigatório.');
    input.stock = parseInt(stockValue, 10);
    if (isNaN(input.stock) || input.stock < 0) {
      throw new Error('O campo "Estoque" deve ser um número positivo ou zero.');
    }

    if (Object.prototype.hasOwnProperty.call(input, 'description')) {
      if (input.description === '' || input.description === undefined) {
        input.description = null;
      }
    }
    
    // Remove o campo 'age' se ele existir (vindo do formulário ou cache)
    if (Object.prototype.hasOwnProperty.call(input, 'age')) {
        delete input.age;
    }

    return input;
};

export const createProduct = async (productData) => {
  try {
    // Valida e prepara os dados usando o helper específico de Produto
    const input = parseProductInput(productData, ['name', 'category', 'price', 'stock']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: CREATE_PRODUCT_MUTATION, variables: { input } })
    });
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    return result.data.createProduct;
  } catch (error) {
    console.error('Error creating product:', error);
    throw error;
  }
};

export const deleteProduct = async (id) => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: DELETE_PRODUCT_MUTATION, variables: { id } })
    });
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    return result.data.deleteProduct;
  } catch (error) {
    console.error('Error deleting product:', error);
    throw error;
  }
};

export const updateProduct = async (id, productData) => {
  try {
    // Valida e prepara os dados usando o helper específico de Produto
    const input = parseProductInput(productData, ['name', 'category', 'price', 'stock']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: UPDATE_PRODUCT_MUTATION, variables: { id, input } })
    });
    const result = await response.json();
    if (result.errors) {
      throw new Error(result.errors[0].message);
    }
    return result.data.updateProduct;
  } catch (error) {
    console.error('Error updating product:', error);
    throw error;
  }
};

// =================================================================
// QUERIES E FUNÇÕES PARA LOJAS (STORES)
// =================================================================
const GET_STORES_QUERY = `
query GetStores {
  stores {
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
      page
      perPage
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
`;

const CREATE_STORE_MUTATION = `
mutation CreateStore($input: StoreInputType!) {
  createStore(input: $input) { id name }
}
`;

const UPDATE_STORE_MUTATION = `
mutation UpdateStore($id: String!, $input: StoreInputType!) {
  updateStore(id: $id, input: $input) { id name }
}
`;

const DELETE_STORE_MUTATION = `
mutation DeleteStore($id: String!) {
  deleteStore(id: $id)
}
`;

// Helper específico para Lojas (Refatorado)
const parseStoreInput = (storeData, requiredFields) => {
    // 1. Validação genérica
    const input = getGQLInput(storeData, requiredFields);

    // 2. Lógica Específica de Loja
    if (input.cep !== undefined && input.cep !== null) {
      const cepValue = String(input.cep).replace(/\D/g, ''); // Limpa CEP
      if (requiredFields.includes('cep') && cepValue.length !== 8) {
          throw new Error('O campo "CEP" deve ter 8 dígitos numéricos.');
      }
      input.cep = cepValue;
    }

    if (input.numero === '') {
        input.numero = null;
    }

    // Remove campos que não pertencem à Loja
    if (Object.prototype.hasOwnProperty.call(input, 'age')) {
        delete input.age;
    }
    if (Object.prototype.hasOwnProperty.call(input, 'description')) {
        delete input.description;
    }

    return input;
};

export const fetchStores = async () => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: GET_STORES_QUERY })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);

    const storesData = result.data.stores;
    if (!storesData || !storesData.items) {
      return [];
    }

    return storesData.items;
  } catch (error) {
    console.error('Error fetching stores:', error);
    return [];
  }
};

export const createStore = async (storeData) => {
  try {
    // 'numero' é opcional, mas se for obrigatório, adicione a 'requiredFields'
    const input = parseStoreInput(storeData, ['name', 'cep', 'rua', 'cidade', 'estado']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: CREATE_STORE_MUTATION, variables: { input } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.createStore;
  } catch (error) {
    console.error('Error creating store:', error);
    throw error;
  }
};

export const updateStore = async (id, storeData) => {
  try {
    const input = parseStoreInput(storeData, ['name', 'cep', 'rua', 'cidade', 'estado']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: UPDATE_STORE_MUTATION, variables: { id, input } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.updateStore;
  } catch (error) {
    console.error('Error updating store:', error);
    throw error;
  }
};

export const deleteStore = async (id) => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: DELETE_STORE_MUTATION, variables: { id } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.deleteStore;
  } catch (error) {
    console.error('Error deleting store:', error);
    throw error;
  }
};

// =================================================================
// QUERIES E FUNÇÕES PARA USUÁRIOS (USERS)
// =================================================================

// Query atualizada para aceitar paginação e filtros
const GET_USERS_QUERY = `
query GetUsers($filter: UserFilter, $pagination: PaginationInput) {
  users(filter: $filter, pagination: $pagination) {
    items {
      id
      name
      email
      age
      role
      isActive
      createdAt
      updatedAt
    }
    pagination {
      page
      perPage
      total
      totalPages
      hasNext
      hasPrev
    }
  }
}
`;

// Mutations para CRUD de usuário (separado do Auth)
const CREATE_USER_MUTATION = `
mutation CreateUser($input: UserInputType!) {
  createUser(input: $input) {
    id
    name
    email
    age
    role
    isActive
  }
}
`;

const UPDATE_USER_MUTATION = `
mutation UpdateUser($id: String!, $input: UserInputType!) {
  updateUser(id: $id, input: $input) {
    id
    name
    email
    age
    role
    isActive
  }
}
`;

const DELETE_USER_MUTATION = `
mutation DeleteUser($id: String!) {
  deleteUser(id: $id)
}
`;

// Helper específico para Usuários (Refatorado)
const parseUserInput = (userData, requiredFields) => {
    // 1. Validação genérica
    const input = getGQLInput(userData, requiredFields);

    // 2. Lógica Específica de Usuário
    if (input.age === '' || input.age === undefined) {
      input.age = null;
    } else {
      input.age = parseInt(input.age, 10);
      if (isNaN(input.age)) throw new Error("Idade deve ser um número.");
    }

    // Remove campos que não pertencem ao Usuário
    if (Object.prototype.hasOwnProperty.call(input, 'description')) {
        delete input.description;
    }
    if (Object.prototype.hasOwnProperty.call(input, 'price')) {
        delete input.price;
    }
     if (Object.prototype.hasOwnProperty.call(input, 'stock')) {
        delete input.stock;
    }

    return input;
};

// Função atualizada para aceitar filtros/paginação e retornar o objeto
export const fetchUsers = async (filter = null, pagination = null) => {
  try {
    const variables = { filter };
    if (pagination) {
      variables.pagination = {
        page: pagination.page,
        perPage: pagination.per_page || pagination.perPage || 10
      };
    } else {
      variables.pagination = { page: 1, perPage: 10 };
    }

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ 
        query: GET_USERS_QUERY,
        variables: variables
      })
    });

    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);

    const usersData = result.data.users;
    if (!usersData) {
      return { items: [], pagination: { total: 0, page: 1, perPage: 10, totalPages: 0, hasNext: false, hasPrev: false } };
    }

    return usersData;
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
};

// Função para criar usuário
export const createUser = async (userData) => {
  try {
    const input = parseUserInput(userData, ['name', 'email']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: CREATE_USER_MUTATION, variables: { input } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.createUser;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

// Função para atualizar usuário
export const updateUser = async (id, userData) => {
  try {
    const input = parseUserInput(userData, ['name', 'email']);

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: UPDATE_USER_MUTATION, variables: { id, input } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.updateUser;
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
};

// Função para deletar usuário
export const deleteUser = async (id) => {
  try {
    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify({ query: DELETE_USER_MUTATION, variables: { id } })
    });
    const result = await response.json();
    if (result.errors) throw new Error(result.errors[0].message);
    return result.data.deleteUser;
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
};


// =================================================================
// MUTATIONS E FUNÇÕES DE AUTENTICAÇÃO (AUTH)
// =================================================================
const LOGIN_MUTATION = `
mutation Login($input: LoginInput!) {
  login(input: $input) {
    accessToken
    tokenType
    user {
      id
      name
      email
      role
      isActive
    }
  }
}
`;

const REGISTER_MUTATION = `
mutation Register($input: RegisterInput!) {
  register(input: $input) {
    accessToken
    tokenType
    user {
      id
      name
      email
      role
      isActive
    }
  }
}
`;

export const loginUser = async (username, password) => {
  const input = { username, password };
  try {
    console.log("[DEBUG loginUser] Tentando login com:", input);
    if (!username || !password) {
       throw new Error("Usuário/Email e Senha são obrigatórios.");
    }

    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: LOGIN_MUTATION, variables: { input } })
    });
    const result = await response.json();
    console.log("[DEBUG loginUser] Resposta recebida do backend:", JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error("[DEBUG loginUser] Erro GraphQL:", result.errors);
      throw new Error(result.errors[0].message);
    }
    if (!result.data || !result.data.login) {
       console.error("[DEBUG loginUser] Resposta inesperada:", result.data);
       throw new Error("Resposta inesperada do servidor durante o login.");
    }
    console.log("[DEBUG loginUser] Retornando dados processados:", result.data.login);
    return result.data.login;
  } catch (error) {
    console.error('Error logging in:', error);
    throw error;
  }
};

export const registerUser = async (name, email, password) => {
  const input = { name, email, password };
   try {
     console.log("[DEBUG registerUser] Tentando registro com:", input);
    if (!name || !email || !password) {
       throw new Error("Nome, Email e Senha são obrigatórios para o cadastro.");
    }
     if (password.length < 6) {
       throw new Error("A senha deve ter pelo menos 6 caracteres.");
     }


    const response = await fetch(GRAPHQL_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query: REGISTER_MUTATION, variables: { input } })
    });
    const result = await response.json();
    console.log("[DEBUG registerUser] Resposta recebida do backend:", JSON.stringify(result, null, 2));

    if (result.errors) {
      console.error("[DEBUG registerUser] Erro GraphQL:", result.errors);
      throw new Error(result.errors[0].message);
    }
      if (!result.data || !result.data.register) {
         console.error("[DEBUG registerUser] Resposta inesperada:", result.data);
         throw new Error("Resposta inesperada do servidor durante o registro.");
      }
      console.log("[DEBUG registerUser] Retornando dados processados:", result.data.register);
    return result.data.register;
  } catch (error) {
    console.error('Error registering:', error);
    throw error;
  }
};


// =================================================================
// FUNÇÕES DE EXPORTAÇÃO
// =================================================================
// API_BASE_URL já está importado no início do arquivo

// Função genérica para download de blobs
const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// Função genérica para chamadas de exportação
const exportData = async (endpoint, filename) => {
     try {
       const token = localStorage.getItem('authToken');
       const headers = {};
       if (token) {
         headers['Authorization'] = `Bearer ${token}`;
       }
       
       const response = await fetch(`${API_BASE_URL}${endpoint}`, { 
           method: 'GET',
           headers: headers 
       });
       
       if (!response.ok) {
           let errorDetail = `HTTP error! status: ${response.status}`;
           try {
               const errorJson = await response.json();
               errorDetail = errorJson.detail || errorDetail;
           } catch (e) { /* Ignora se não for JSON */ }
           throw new Error(errorDetail);
       }
       const blob = await response.blob();
       downloadBlob(blob, filename);
       return true;
     } catch (error) {
       console.error(`Error exporting ${filename}:`, error);
       throw error;
     }
}

export const exportOrders = async () => {
    return exportData('/api/export/pedidos', 'relatorio_pedidos.xlsx');
};

export const exportProducts = async () => {
    return exportData('/api/export/produtos', 'relatorio_produtos.xlsx');
};

export const exportRoutes = async () => {
    return exportData('/api/export/rotas', 'relatorio_rotas.xlsx');
};