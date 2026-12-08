/**
 * Error Handler Utilities
 * Centraliza tratamento de erros da API
 * Princípio SOLID - Single Responsibility Principle
 */

import { ERROR_MESSAGES, HTTP_STATUS } from '../constants/apiConstants';

export interface ApiError {
  message: string;
  statusCode?: number;
  code?: string;
  details?: any;
}

/**
 * Extrai mensagem de erro amigável de um erro da API
 * @param error - Erro capturado
 * @returns Mensagem de erro formatada
 */
export const getErrorMessage = (error: any): string => {
  // Erro de rede
  if (error.message === 'Network Error') {
    return ERROR_MESSAGES.NETWORK;
  }

  // Erro de timeout
  if (error.code === 'ECONNABORTED') {
    return ERROR_MESSAGES.TIMEOUT;
  }

  // Erro HTTP com resposta
  if (error.response) {
    const { status, data } = error.response;

    switch (status) {
      case HTTP_STATUS.UNAUTHORIZED:
        return ERROR_MESSAGES.UNAUTHORIZED;
      case HTTP_STATUS.FORBIDDEN:
        return ERROR_MESSAGES.FORBIDDEN;
      case HTTP_STATUS.NOT_FOUND:
        return ERROR_MESSAGES.NOT_FOUND;
      case HTTP_STATUS.VALIDATION_ERROR:
        return data?.message || ERROR_MESSAGES.VALIDATION_ERROR;
      case HTTP_STATUS.SERVER_ERROR:
      case HTTP_STATUS.SERVICE_UNAVAILABLE:
        return ERROR_MESSAGES.SERVER_ERROR;
      default:
        return data?.message || ERROR_MESSAGES.GENERIC;
    }
  }

  // Erro GraphQL
  if (error.graphQLErrors && error.graphQLErrors.length > 0) {
    return error.graphQLErrors[0].message || ERROR_MESSAGES.GENERIC;
  }

  // Mensagem customizada do erro
  if (error.message) {
    return error.message;
  }

  return ERROR_MESSAGES.GENERIC;
};

/**
 * Cria um objeto ApiError estruturado
 * @param error - Erro capturado
 * @returns Objeto ApiError
 */
export const createApiError = (error: any): ApiError => {
  return {
    message: getErrorMessage(error),
    statusCode: error.response?.status,
    code: error.code,
    details: error.response?.data,
  };
};

/**
 * Verifica se é um erro de autenticação
 * @param error - Erro capturado
 * @returns true se for erro de autenticação
 */
export const isAuthError = (error: any): boolean => {
  return error.response?.status === HTTP_STATUS.UNAUTHORIZED;
};

/**
 * Verifica se é um erro de validação
 * @param error - Erro capturado
 * @returns true se for erro de validação
 */
export const isValidationError = (error: any): boolean => {
  return error.response?.status === HTTP_STATUS.VALIDATION_ERROR;
};

/**
 * Verifica se é um erro de rede
 * @param error - Erro capturado
 * @returns true se for erro de rede
 */
export const isNetworkError = (error: any): boolean => {
  return error.message === 'Network Error' || error.code === 'ECONNABORTED';
};

/**
 * Loga erro no console com formatação
 * @param context - Contexto do erro (ex: "Login", "Carregar Lojas")
 * @param error - Erro capturado
 */
export const logError = (context: string, error: any): void => {
  const apiError = createApiError(error);

  console.group(`❌ Erro em ${context}`);
  console.error('Mensagem:', apiError.message);
  if (apiError.statusCode) {
    console.error('Status:', apiError.statusCode);
  }
  if (apiError.code) {
    console.error('Código:', apiError.code);
  }
  if (apiError.details) {
    console.error('Detalhes:', apiError.details);
  }
  console.groupEnd();
};
