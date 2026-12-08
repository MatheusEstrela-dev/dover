/**
 * Constantes da API
 * Centraliza mensagens de erro, timeouts e configurações
 * Princípio DRY - Don't Repeat Yourself
 */

// ============================================
// MENSAGENS DE ERRO PADRÃO
// ============================================
export const ERROR_MESSAGES = {
  NETWORK: 'Erro de rede. Verifique sua conexão.',
  TIMEOUT: 'A requisição demorou muito. Tente novamente.',
  UNAUTHORIZED: 'Sessão expirada. Faça login novamente.',
  FORBIDDEN: 'Você não tem permissão para acessar este recurso.',
  NOT_FOUND: 'Recurso não encontrado.',
  SERVER_ERROR: 'Erro no servidor. Tente novamente mais tarde.',
  VALIDATION_ERROR: 'Dados inválidos. Verifique os campos.',
  GENERIC: 'Ocorreu um erro. Tente novamente.',
} as const;

// ============================================
// MENSAGENS DE SUCESSO PADRÃO
// ============================================
export const SUCCESS_MESSAGES = {
  CREATE: 'Criado com sucesso!',
  UPDATE: 'Atualizado com sucesso!',
  DELETE: 'Excluído com sucesso!',
  SAVE: 'Salvo com sucesso!',
  LOGIN: 'Login realizado com sucesso!',
  LOGOUT: 'Logout realizado com sucesso!',
} as const;

// ============================================
// CÓDIGOS DE STATUS HTTP
// ============================================
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  VALIDATION_ERROR: 422,
  SERVER_ERROR: 500,
  SERVICE_UNAVAILABLE: 503,
} as const;

// ============================================
// CONFIGURAÇÕES DE TIMEOUT
// ============================================
export const TIMEOUTS = {
  DEFAULT: 15000,    // 15 segundos
  UPLOAD: 60000,     // 60 segundos para uploads
  DOWNLOAD: 30000,   // 30 segundos para downloads
  SHORT: 5000,       // 5 segundos para operações rápidas
} as const;

// ============================================
// CONFIGURAÇÕES DE PAGINAÇÃO
// ============================================
export const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_PER_PAGE: 20,
  MAX_PER_PAGE: 100,
} as const;

// ============================================
// PERFIS DE AMBIENTE
// ============================================
export const PROFILES = {
  LOCAL: 'LOCAL',
  PRODUCTION: 'PRODUCTION',
} as const;

// ============================================
// ENDPOINTS
// ============================================
export const ENDPOINTS = {
  AUTH: '/auth',
  GRAPHQL: '/graphql',
  HEALTH: '/health',
  API: '/api',
} as const;

// ============================================
// HEADERS PADRÃO
// ============================================
export const DEFAULT_HEADERS = {
  'Content-Type': 'application/json',
  'Accept': 'application/json',
} as const;

// ============================================
// STORAGE KEYS
// ============================================
export const STORAGE_KEYS = {
  AUTH_TOKEN: 'authToken',
  USER_DATA: 'userData',
  THEME: 'theme',
  LANGUAGE: 'language',
} as const;
