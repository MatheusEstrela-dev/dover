import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Configuração de API com detecção automática de IP
 * COMPATÍVEL COM EXPO SDK 54 + EXPO GO
 *
 * FUNCIONA AUTOMATICAMENTE:
 * - Detecta IP do Expo Go automaticamente
 * - Usa variável de ambiente se configurada
 * - Fallback inteligente por plataforma
 */

interface ApiConfig {
  baseURL: string;
  port: number;
  timeout: number;
}

/**
 * Detecta se está rodando no Expo Go
 */
const isExpoGo = (): boolean => {
  return Constants.appOwnership === 'expo';
};

/**
 * Obtém o IP do servidor Expo (quando rodando via Expo Go)
 */
const getExpoHostIp = (): string | null => {
  try {
    // No Expo Go, o hostUri contém o IP do servidor de desenvolvimento
    const hostUri = Constants.expoConfig?.hostUri;
    if (hostUri) {
      // Remove a porta (ex: "192.168.1.100:8081" -> "192.168.1.100")
      return hostUri.split(':')[0];
    }
  } catch (error) {
    console.warn('Erro ao obter IP do Expo:', error);
  }
  return null;
};

/**
 * Obtém o host da API (AUTOMÁTICO!)
 */
const getApiHost = (): string => {
  // 1. PRIORIDADE: Variável de ambiente (.env)
  const envHost = process.env.EXPO_PUBLIC_API_HOST;
  if (envHost && envHost !== 'SEU_IP_AQUI') {
    console.log('🔧 API Host (.env):', envHost);
    return envHost;
  }

  // 2. EXPO GO: Usa o mesmo IP do servidor Expo
  if (isExpoGo()) {
    const expoIp = getExpoHostIp();
    if (expoIp) {
      console.log('📱 API Host (Expo Go):', expoIp);
      return expoIp;
    }
  }

  // 3. FALLBACK: Baseado na plataforma
  if (Platform.OS === 'android') {
    console.log('🤖 API Host (Android Emulator): 10.0.2.2');
    return '10.0.2.2';
  }

  console.log('🍎 API Host (iOS/Web): localhost');
  return 'localhost';
};

/**
 * Lista de IPs possíveis para fallback manual
 * (Usado apenas se a detecção automática falhar)
 */
const getPossibleHosts = (): string[] => [
  getApiHost(),        // IP detectado automaticamente (PRIORITÁRIO!)
  'localhost',
  '192.168.1.100',     // Exemplo - adicione seu IP aqui
  '192.168.0.100',     // Exemplo alternativo
  '192.168.56.1',      // IP da equipe
  '10.0.2.2',          // Android Emulator
  '127.0.0.1',
];

/**
 * Detecta o IP da API automaticamente
 * Testa conectividade com cada host possível
 */
const detectApiHost = async (): Promise<string> => {
  const possibleHosts = getPossibleHosts();

  // Em desenvolvimento, tenta detectar o IP automaticamente
  for (const host of possibleHosts) {
    try {
      const url = `http://${host}:8000/health`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);

      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (response.ok) {
        console.log(`✅ API encontrada em: ${host}`);
        return host;
      }
    } catch (error) {
      // Continua tentando próximo host
      continue;
    }
  }

  // Fallback para host automático
  const autoHost = getApiHost();
  console.warn(`⚠️ API não encontrada. Usando ${autoHost} como fallback`);
  return autoHost;
};

/**
 * Configuração da API
 */
export const API_CONFIG: ApiConfig = {
  baseURL: `http://${getApiHost()}:8000`,
  port: 8000,
  timeout: 10000,
};

/**
 * Inicializa a configuração da API com detecção automática
 */
export const initializeApiConfig = async (): Promise<string> => {
  const host = await detectApiHost();
  const baseURL = `http://${host}:8000`;

  // Atualiza a configuração
  (API_CONFIG as any).baseURL = baseURL;

  return baseURL;
};

/**
 * Endpoints da API
 */
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  ME: '/me',

  // GraphQL
  GRAPHQL: '/graphql',

  // Health
  HEALTH: '/health',
};

/**
 * URL completa para um endpoint
 */
export const getApiUrl = (endpoint: string): string => {
  return `${API_CONFIG.baseURL}${endpoint}`;
};

export default API_CONFIG;
