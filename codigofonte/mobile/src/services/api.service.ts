import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { API_CONFIG, initializeApiConfig, getApiUrl } from '../../api.config';

/**
 * Serviço de API para comunicação com o backend Dover
 * Comunica diretamente com a porta 8000 (FastAPI + MongoDB/CosmoDB Azure)
 */

class ApiService {
  private api: AxiosInstance;
  private token: string | null = null;
  private isInitialized: boolean = false;

  constructor() {
    this.api = axios.create({
      baseURL: API_CONFIG.baseURL,
      timeout: API_CONFIG.timeout,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Inicializa a API com detecção automática de IP
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      const baseURL = await initializeApiConfig();
      this.api.defaults.baseURL = baseURL;
      this.isInitialized = true;
      console.log('✅ API Service inicializado:', baseURL);
    } catch (error) {
      console.error('❌ Erro ao inicializar API Service:', error);
      throw error;
    }
  }

  /**
   * Configura interceptors para logging e autenticação
   */
  private setupInterceptors(): void {
    // Request interceptor
    this.api.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          this.clearToken();
        }
        return Promise.reject(error);
      }
    );
  }

  /**
   * Define o token de autenticação
   */
  setToken(token: string): void {
    this.token = token;
  }

  /**
   * Limpa o token de autenticação
   */
  clearToken(): void {
    this.token = null;
  }

  /**
   * GET request
   */
  async get<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.get(url, config);
    return response.data;
  }

  /**
   * POST request
   */
  async post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.post(url, data, config);
    return response.data;
  }

  /**
   * PUT request
   */
  async put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.put(url, data, config);
    return response.data;
  }

  /**
   * DELETE request
   */
  async delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response: AxiosResponse<T> = await this.api.delete(url, config);
    return response.data;
  }

  /**
   * GraphQL query
   */
  async graphql<T = any>(query: string, variables?: any): Promise<T> {
    const response = await this.post<{ data: T }>('/graphql', {
      query,
      variables,
    });
    return response.data;
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.get('/health');
      return true;
    } catch {
      return false;
    }
  }
}

export const apiService = new ApiService();
export default apiService;
