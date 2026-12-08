/**
 * Dover Mobile - Monitor de Tráfego de Rede
 * Monitora uso de dados de rede do aplicativo
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface NetworkRequest {
  id: string;
  url: string;
  method: string;
  timestamp: number;
  requestSize: number; // bytes enviados
  responseSize: number; // bytes recebidos
  statusCode?: number;
  duration?: number; // ms
}

export interface NetworkStats {
  totalRequests: number;
  totalUpload: number; // bytes
  totalDownload: number; // bytes
  totalData: number; // bytes total
  todayRequests: number;
  todayUpload: number;
  todayDownload: number;
  todayData: number;
  requests: NetworkRequest[];
}

class NetworkMonitor {
  private requests: NetworkRequest[] = [];
  private readonly MAX_REQUESTS = 1000; // Limitar histórico
  private readonly STORAGE_KEY = '@Dover:networkStats';

  /**
   * Calcula tamanho aproximado de dados em bytes
   */
  private calculateSize(data: any): number {
    if (!data) return 0;
    
    try {
      let jsonString: string;
      
      if (typeof data === 'string') {
        jsonString = data;
      } else if (typeof data === 'object') {
        jsonString = JSON.stringify(data);
      } else if (data instanceof ArrayBuffer) {
        return data.byteLength;
      } else {
        jsonString = JSON.stringify(data);
      }
      
      // Calcula tamanho aproximado em bytes UTF-8
      // Aproximação: caracteres ASCII = 1 byte, outros = 2-4 bytes
      // Usamos uma estimativa conservadora de 1.5 bytes por caractere em média
      // Para strings com muitos caracteres não-ASCII, isso pode subestimar levemente
      let byteLength = 0;
      for (let i = 0; i < jsonString.length; i++) {
        const charCode = jsonString.charCodeAt(i);
        if (charCode <= 0x7F) {
          byteLength += 1; // ASCII
        } else if (charCode <= 0x7FF) {
          byteLength += 2; // 2 bytes UTF-8
        } else if (charCode >= 0xD800 && charCode <= 0xDFFF) {
          // Surrogate pair (emojis, etc)
          byteLength += 4;
          i++; // Skip next char as it's part of the pair
        } else {
          byteLength += 3; // 3 bytes UTF-8
        }
      }
      
      return byteLength;
    } catch {
      // Fallback: usa length da string JSON se houver erro
      try {
        return JSON.stringify(data || '').length;
      } catch {
        return 0;
      }
    }
  }

  /**
   * Registra uma requisição HTTP
   */
  async recordRequest(
    url: string,
    method: string,
    requestData?: any,
    responseData?: any,
    statusCode?: number,
    duration?: number
  ): Promise<void> {
    const requestSize = this.calculateSize(requestData);
    const responseSize = this.calculateSize(responseData);

    const request: NetworkRequest = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      url,
      method: method.toUpperCase(),
      timestamp: Date.now(),
      requestSize,
      responseSize,
      statusCode,
      duration,
    };

    this.requests.push(request);

    // Limitar tamanho do histórico
    if (this.requests.length > this.MAX_REQUESTS) {
      this.requests = this.requests.slice(-this.MAX_REQUESTS);
    }

    // Salvar no AsyncStorage
    await this.saveStats();
  }

  /**
   * Obtém estatísticas de uso de dados
   */
  getStats(): NetworkStats {
    const now = Date.now();
    const todayStart = new Date().setHours(0, 0, 0, 0);

    // Total de todas as requisições
    const totalRequests = this.requests.length;
    const totalUpload = this.requests.reduce((sum, req) => sum + req.requestSize, 0);
    const totalDownload = this.requests.reduce((sum, req) => sum + req.responseSize, 0);
    const totalData = totalUpload + totalDownload;

    // Requisições de hoje
    const todayRequests = this.requests.filter(req => req.timestamp >= todayStart);
    const todayUpload = todayRequests.reduce((sum, req) => sum + req.requestSize, 0);
    const todayDownload = todayRequests.reduce((sum, req) => sum + req.responseSize, 0);
    const todayData = todayUpload + todayDownload;

    return {
      totalRequests,
      totalUpload,
      totalDownload,
      totalData,
      todayRequests: todayRequests.length,
      todayUpload,
      todayDownload,
      todayData,
      requests: [...this.requests].reverse(), // Mais recentes primeiro
    };
  }

  /**
   * Limpa todas as estatísticas
   */
  async clearStats(): Promise<void> {
    this.requests = [];
    await AsyncStorage.removeItem(this.STORAGE_KEY);
  }

  /**
   * Salva estatísticas no AsyncStorage
   */
  private async saveStats(): Promise<void> {
    try {
      // Salvar apenas as últimas 100 requisições para economizar espaço
      const recentRequests = this.requests.slice(-100);
      await AsyncStorage.setItem(this.STORAGE_KEY, JSON.stringify(recentRequests));
    } catch (error) {
      console.error('Erro ao salvar estatísticas de rede:', error);
    }
  }

  /**
   * Carrega estatísticas do AsyncStorage
   */
  async loadStats(): Promise<void> {
    try {
      const saved = await AsyncStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.requests = JSON.parse(saved);
      }
    } catch (error) {
      console.error('Erro ao carregar estatísticas de rede:', error);
    }
  }

  /**
   * Formata bytes para formato legível
   */
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }
}

export const networkMonitor = new NetworkMonitor();

