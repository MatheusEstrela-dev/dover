import { Platform } from 'react-native';
import Constants from 'expo-constants';

/**
 * Serviço de Configuração de Rede
 * Detecta automaticamente o IP do backend e sincroniza com Expo Go
 */

interface NetworkConfig {
  apiHost: string;
  apiPort: number;
  apiBaseUrl: string;
  isExpoGo: boolean;
  platform: string;
}

class NetworkService {
  private config: NetworkConfig | null = null;

  /**
   * Detecta se está rodando no Expo Go
   */
  private isRunningInExpoGo(): boolean {
    return Constants.appOwnership === 'expo';
  }

  /**
   * Obtém o IP do manifesto do Expo (quando rodando via Expo Go)
   */
  private getExpoHostUrl(): string | null {
    try {
      // No Expo Go, o manifesto contém o IP do servidor de desenvolvimento
      const manifest = Constants.expoConfig;
      const debuggerHost = Constants.expoConfig?.hostUri;

      if (debuggerHost) {
        // Remove a porta do debugger (geralmente :19000 ou :19001)
        const host = debuggerHost.split(':')[0];
        return host;
      }

      // Fallback: tenta extrair do hostUri
      if (manifest?.hostUri) {
        return manifest.hostUri.split(':')[0];
      }
    } catch (error) {
      console.warn('Não foi possível obter IP do Expo:', error);
    }

    return null;
  }

  /**
   * Obtém o host da API baseado na plataforma e ambiente
   */
  private getApiHost(): string {
    // 1. Prioridade: Variável de ambiente configurada
    const envHost = process.env.EXPO_PUBLIC_API_HOST;
    if (envHost && envHost !== 'SEU_IP_AQUI') {
      console.log('🔧 Usando IP do .env:', envHost);
      return envHost;
    }

    // 2. Se estiver no Expo Go, usa o IP do servidor de desenvolvimento
    if (this.isRunningInExpoGo()) {
      const expoHost = this.getExpoHostUrl();
      if (expoHost) {
        console.log('📱 Usando IP do Expo Go:', expoHost);
        return expoHost;
      }
    }

    // 3. Fallback baseado na plataforma
    if (Platform.OS === 'android') {
      // Android Emulator usa 10.0.2.2 para acessar localhost do host
      console.log('🤖 Usando IP para Android Emulator: 10.0.2.2');
      return '10.0.2.2';
    }

    // 4. iOS Simulator e Web usam localhost
    console.log('🍎 Usando localhost (iOS/Web)');
    return 'localhost';
  }

  /**
   * Inicializa a configuração de rede
   */
  initialize(): NetworkConfig {
    if (this.config) {
      return this.config;
    }

    const apiHost = this.getApiHost();
    const apiPort = parseInt(process.env.EXPO_PUBLIC_API_PORT || '8000', 10);
    const apiBaseUrl = `http://${apiHost}:${apiPort}`;

    this.config = {
      apiHost,
      apiPort,
      apiBaseUrl,
      isExpoGo: this.isRunningInExpoGo(),
      platform: Platform.OS,
    };

    console.log('🌐 Configuração de Rede:', this.config);

    return this.config;
  }

  /**
   * Obtém a configuração atual
   */
  getConfig(): NetworkConfig {
    if (!this.config) {
      return this.initialize();
    }
    return this.config;
  }

  /**
   * Testa a conectividade com a API
   */
  async testConnection(): Promise<{
    success: boolean;
    url: string;
    responseTime?: number;
    error?: string;
  }> {
    const { apiBaseUrl } = this.getConfig();
    const healthUrl = `${apiBaseUrl}/health`;
    const startTime = Date.now();

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(healthUrl, {
        method: 'GET',
        signal: controller.signal,
        headers: {
          'Accept': 'application/json',
        },
      });

      clearTimeout(timeoutId);
      const responseTime = Date.now() - startTime;

      if (response.ok) {
        console.log(`✅ API conectada em ${responseTime}ms:`, healthUrl);
        return {
          success: true,
          url: healthUrl,
          responseTime,
        };
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
    } catch (error: any) {
      const errorMessage = error.message || 'Erro desconhecido';
      console.error('❌ Falha ao conectar na API:', errorMessage);
      return {
        success: false,
        url: healthUrl,
        error: errorMessage,
      };
    }
  }

  /**
   * Obtém informações de debug da rede
   */
  getDebugInfo(): object {
    const config = this.getConfig();
    const expoConstants = {
      appOwnership: Constants.appOwnership,
      deviceName: Constants.deviceName,
      expoVersion: Constants.expoVersion,
      hostUri: Constants.expoConfig?.hostUri,
      manifest: Constants.expoConfig,
    };

    return {
      config,
      platform: {
        os: Platform.OS,
        version: Platform.Version,
      },
      expo: expoConstants,
      env: {
        EXPO_PUBLIC_API_HOST: process.env.EXPO_PUBLIC_API_HOST,
        EXPO_PUBLIC_API_PORT: process.env.EXPO_PUBLIC_API_PORT,
      },
    };
  }
}

export const networkService = new NetworkService();
export default networkService;
