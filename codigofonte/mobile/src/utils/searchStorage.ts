/**
 * Search Storage Utilities
 * Gerencia armazenamento de pesquisas frequentes e histórico
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const SEARCH_HISTORY_KEY = '@dover_search_history';
const MAX_HISTORY_ITEMS = 20;
const MAX_FREQUENT_ITEMS = 10;

export interface SearchHistoryItem {
  query: string;
  timestamp: number;
  count: number;
  lastSearched: number;
}

/**
 * Salva uma pesquisa no histórico
 */
export const saveSearchHistory = async (query: string): Promise<void> => {
  try {
    if (!query.trim()) return;

    const historyJson = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    const history: SearchHistoryItem[] = historyJson ? JSON.parse(historyJson) : [];

    // Verificar se já existe
    const existingIndex = history.findIndex(item => item.query.toLowerCase() === query.toLowerCase());
    
    if (existingIndex >= 0) {
      // Atualizar existente
      history[existingIndex].count += 1;
      history[existingIndex].lastSearched = Date.now();
    } else {
      // Adicionar novo
      history.unshift({
        query: query.trim(),
        timestamp: Date.now(),
        count: 1,
        lastSearched: Date.now(),
      });
    }

    // Ordenar por frequência e data
    history.sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return b.lastSearched - a.lastSearched;
    });

    // Limitar tamanho
    const limitedHistory = history.slice(0, MAX_HISTORY_ITEMS);
    
    await AsyncStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error('Erro ao salvar histórico de busca:', error);
  }
};

/**
 * Obtém o histórico de pesquisas
 */
export const getSearchHistory = async (): Promise<SearchHistoryItem[]> => {
  try {
    const historyJson = await AsyncStorage.getItem(SEARCH_HISTORY_KEY);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error('Erro ao obter histórico de busca:', error);
    return [];
  }
};

/**
 * Obtém pesquisas frequentes (top N)
 */
export const getFrequentSearches = async (limit: number = MAX_FREQUENT_ITEMS): Promise<string[]> => {
  try {
    const history = await getSearchHistory();
    
    // Filtrar apenas pesquisas com count > 1 e ordenar por frequência
    const frequent = history
      .filter(item => item.count > 1)
      .sort((a, b) => {
        if (b.count !== a.count) return b.count - a.count;
        return b.lastSearched - a.lastSearched;
      })
      .slice(0, limit)
      .map(item => item.query);

    return frequent;
  } catch (error) {
    console.error('Erro ao obter pesquisas frequentes:', error);
    return [];
  }
};

/**
 * Limpa o histórico de pesquisas
 */
export const clearSearchHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(SEARCH_HISTORY_KEY);
  } catch (error) {
    console.error('Erro ao limpar histórico de busca:', error);
  }
};

