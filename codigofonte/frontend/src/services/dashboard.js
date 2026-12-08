/**
 * Serviço para consumir dados do dashboard
 * Implementa princípios SOLID e DRY
 */
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

class DashboardService {
  /**
   * Classe responsável por gerenciar comunicação com API do dashboard
   * Segue o princípio da Responsabilidade Única (SRP)
   */
  
  constructor() {
    this.baseURL = `${API_BASE_URL}/dashboard`;
  }

  /**
   * Obtém métricas do dashboard
   * @returns {Promise<Object>} Métricas do dashboard
   */
  async getMetrics() {
    try {
      const response = await fetch(`${this.baseURL}/metrics/public`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao obter métricas do dashboard:', error);
      throw new Error(`Falha ao carregar métricas: ${error.message}`);
    }
  }

  /**
   * Obtém dados compatíveis com Streamlit
   * @returns {Promise<Object>} Dados do Streamlit
   */
  async getStreamlitData() {
    try {
      const response = await fetch(`${this.baseURL}/streamlit-data/public`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao obter dados do Streamlit:', error);
      throw new Error(`Falha ao carregar dados do Streamlit: ${error.message}`);
    }
  }

  /**
   * Verifica saúde do dashboard
   * @returns {Promise<Object>} Status de saúde
   */
  async getHealth() {
    try {
      const response = await fetch(`${this.baseURL}/health`);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Erro ao verificar saúde do dashboard:', error);
      return {
        status: 'unhealthy',
        dashboard_status: 'error',
        database_connection: 'disconnected',
        error: error.message
      };
    }
  }

  /**
   * Obtém dados completos do dashboard (métricas + analytics)
   * @returns {Promise<Object>} Dados completos
   */
  async getCompleteDashboardData() {
    try {
      const [metricsResponse, streamlitResponse] = await Promise.all([
        this.getMetrics(),
        this.getStreamlitData()
      ]);

      return {
        metrics: metricsResponse.data,
        streamlit: streamlitResponse.data,
        success: true,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      console.error('Erro ao obter dados completos do dashboard:', error);
      return {
        metrics: null,
        streamlit: null,
        success: false,
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

// Instância singleton do serviço
const dashboardService = new DashboardService();

export default dashboardService;
