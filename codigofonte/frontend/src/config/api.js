/**
 * Configuração centralizada da API
 * Detecta automaticamente o ambiente e retorna a URL correta
 */

/**
 * Obtém a URL base da API baseado no ambiente
 * @returns {string} URL base da API
 */
export const getApiBaseUrl = () => {
  // Se estiver em produção no Azure (doversite.azurewebsites.net)
  if (window.location.hostname.includes('azurewebsites.net')) {
    return 'https://apidover.azurewebsites.net';
  }
  
  // Se estiver rodando localmente (não no Docker), sempre usa localhost
  // Detecta se está rodando no navegador local (localhost ou 127.0.0.1)
  const isLocalBrowser = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1' ||
                         window.location.hostname === '';
  
  // Se estiver no navegador local E a variável de ambiente aponta para 'backend' (Docker),
  // usa localhost em vez disso
  if (isLocalBrowser) {
    const envUrl = process.env.REACT_APP_API_URL;
    if (envUrl && envUrl.includes('backend:')) {
      // Substitui 'backend' por 'localhost' quando roda localmente
      return envUrl.replace('backend:', 'localhost:');
    }
    // Se não há variável de ambiente ou não aponta para backend, usa localhost
    return process.env.REACT_APP_API_URL || 'http://localhost:8000';
  }
  
  // Se estiver dentro do Docker (hostname diferente de localhost), usa a variável de ambiente
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Fallback para desenvolvimento local
  return 'http://localhost:8000';
};

/**
 * URL base da API
 */
export const API_BASE_URL = getApiBaseUrl();

/**
 * Endpoint GraphQL
 */
export const GRAPHQL_ENDPOINT = `${API_BASE_URL}/graphql`;

/**
 * Endpoint REST de autenticação
 */
export const AUTH_ENDPOINT = `${API_BASE_URL}/auth`;

/**
 * Endpoint do Dashboard
 */
export const DASHBOARD_ENDPOINT = `${API_BASE_URL}/dashboard`;

/**
 * Endpoint do Streamlit
 */
export const STREAMLIT_ENDPOINT = `${API_BASE_URL.replace(':8000', ':8501')}`;

// Log da configuração (apenas em desenvolvimento)
if (process.env.NODE_ENV === 'development') {
  const isLocalBrowser = window.location.hostname === 'localhost' || 
                         window.location.hostname === '127.0.0.1' ||
                         window.location.hostname === '';
  console.log('🔧 API Config:', {
    hostname: window.location.hostname,
    isLocalBrowser: isLocalBrowser,
    envApiUrl: process.env.REACT_APP_API_URL,
    apiBaseUrl: API_BASE_URL,
    graphqlEndpoint: GRAPHQL_ENDPOINT,
    environment: process.env.REACT_APP_ENVIRONMENT || 'development'
  });
}

