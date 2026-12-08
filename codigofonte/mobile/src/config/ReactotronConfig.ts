/**
 * Reactotron Configuration
 * Debug tool para React Native - visualize logs, state, API calls, etc.
 *
 * Download: https://github.com/infinitered/reactotron/releases
 */

import Reactotron from 'reactotron-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Importa configuração de IP auto-detectado
let API_CONFIG;
try {
  API_CONFIG = require('../../api.config.js');
} catch (error) {
  console.warn('⚠️  api.config.js não encontrado para Reactotron');
  API_CONFIG = {
    HOST_IP: 'localhost',
  };
}

/**
 * Configura o Reactotron para desenvolvimento
 */
const reactotronConfig = Reactotron
  .configure({
    name: 'Dover Mobile',
    // Conecta ao Reactotron Desktop rodando na mesma máquina
    host: API_CONFIG.HOST_IP,
    port: 9090, // Porta padrão do Reactotron
  })
  .setAsyncStorageHandler(AsyncStorage) // Monitora AsyncStorage
  .useReactNative({
    // Plugins opcionais
    asyncStorage: {
      ignore: ['secret'], // Ignora keys com 'secret' no nome
    },
    networking: {
      // Monitora chamadas de rede
      ignoreUrls: /symbolicate|logs/, // Ignora logs internos do Expo
    },
    editor: false, // Desabilita editor (não funciona bem com Expo)
    overlay: false, // Desabilita overlay
    errors: { veto: (frame) => false }, // Captura todos os erros
    storybook: false,
  })
  .connect(); // Conecta ao Reactotron Desktop

/**
 * Configuração custom de logs
 */
const customReactotron = {
  ...reactotronConfig,

  /**
   * Log customizado com timestamp
   */
  log: (...args: any[]) => {
    if (__DEV__) {
      const timestamp = new Date().toLocaleTimeString('pt-BR');
      reactotronConfig.display({
        name: '📝 LOG',
        preview: `[${timestamp}]`,
        value: args,
      });
    }
  },

  /**
   * Log de erro customizado
   */
  error: (message: string, error?: any) => {
    if (__DEV__) {
      reactotronConfig.display({
        name: '❌ ERROR',
        preview: message,
        value: error,
        important: true,
      });
    }
  },

  /**
   * Log de sucesso customizado
   */
  success: (message: string, data?: any) => {
    if (__DEV__) {
      reactotronConfig.display({
        name: '✅ SUCCESS',
        preview: message,
        value: data,
      });
    }
  },

  /**
   * Log de API call
   */
  apiCall: (method: string, url: string, data?: any) => {
    if (__DEV__) {
      reactotronConfig.display({
        name: '🌐 API CALL',
        preview: `${method} ${url}`,
        value: data,
      });
    }
  },

  /**
   * Log de navegação
   */
  navigation: (screen: string, params?: any) => {
    if (__DEV__) {
      reactotronConfig.display({
        name: '🧭 NAVIGATION',
        preview: `→ ${screen}`,
        value: params,
      });
    }
  },
};

// Torna o Reactotron disponível globalmente no console
if (__DEV__) {
  console.log('🔧 Reactotron configurado!');
  console.log(`   Host: ${API_CONFIG.HOST_IP}:9090`);
  console.log('   Abra o Reactotron Desktop para visualizar logs\n');

  // Disponibiliza globalmente para debug no console
  (global as any).Reactotron = customReactotron;
}

export default __DEV__ ? customReactotron : null;
