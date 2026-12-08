/**
 * Dover Mobile - Utilitário de Avatares
 * Gerencia seleção e armazenamento de avatares do usuário
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Avatar {
  id: string;
  emoji: string;
  name: string;
  color: string;
}

// Coleção de avatares disponíveis
export const AVATARS: Avatar[] = [
  // Linha 1 - Mulheres com cabelo escuro e top azul
  { id: '1', emoji: '👩', name: 'Mulher 1', color: '#E0E7FF' },
  { id: '2', emoji: '👩‍🦱', name: 'Mulher 2', color: '#E0E7FF' },
  { id: '3', emoji: '👩‍🦰', name: 'Mulher 3', color: '#E0E7FF' },
  { id: '4', emoji: '👩‍🦳', name: 'Mulher 4', color: '#E0E7FF' },
  { id: '5', emoji: '👩‍🦲', name: 'Mulher 5', color: '#E0E7FF' },
  
  // Linha 2 - Mulheres com cabelo claro e top rosa
  { id: '6', emoji: '👱‍♀️', name: 'Mulher 6', color: '#FCE7F3' },
  { id: '7', emoji: '👱', name: 'Mulher 7', color: '#FCE7F3' },
  { id: '8', emoji: '👩‍🦰', name: 'Mulher 8', color: '#FCE7F3' },
  { id: '9', emoji: '👩‍🦱', name: 'Mulher 9', color: '#FCE7F3' },
  { id: '10', emoji: '👩', name: 'Mulher 10', color: '#FCE7F3' },
  
  // Linha 3 - Homens com cabelo escuro e top azul
  { id: '11', emoji: '👨', name: 'Homem 1', color: '#DBEAFE' },
  { id: '12', emoji: '👨‍🦱', name: 'Homem 2', color: '#DBEAFE' },
  { id: '13', emoji: '👨‍🦰', name: 'Homem 3', color: '#DBEAFE' },
  { id: '14', emoji: '👨‍🦳', name: 'Homem 4', color: '#DBEAFE' },
  { id: '15', emoji: '👨‍🦲', name: 'Homem 5', color: '#DBEAFE' },
  
  // Linha 4 - Homens com cabelo claro e top verde
  { id: '16', emoji: '👱‍♂️', name: 'Homem 6', color: '#D1FAE5' },
  { id: '17', emoji: '👨', name: 'Homem 7', color: '#D1FAE5' },
  { id: '18', emoji: '👨‍🦱', name: 'Homem 8', color: '#D1FAE5' },
  { id: '19', emoji: '👨‍🦰', name: 'Homem 9', color: '#D1FAE5' },
  { id: '20', emoji: '👨‍🦳', name: 'Homem 10', color: '#D1FAE5' },
  
  // Linha 5 - Homens com barba e top laranja
  { id: '21', emoji: '🧔', name: 'Homem com Barba', color: '#FED7AA' },
  { id: '22', emoji: '🧔‍♂️', name: 'Homem com Barba 2', color: '#FED7AA' },
  { id: '23', emoji: '👨‍🦲', name: 'Homem Careca', color: '#FED7AA' },
  { id: '24', emoji: '👨', name: 'Homem 11', color: '#FED7AA' },
  { id: '25', emoji: '👨‍🦱', name: 'Homem 12', color: '#FED7AA' },
  
  // Linha 6 - Homens com tom de pele escuro e top amarelo
  { id: '26', emoji: '👨🏿', name: 'Homem 13', color: '#FEF3C7' },
  { id: '27', emoji: '👨🏾', name: 'Homem 14', color: '#FEF3C7' },
  { id: '28', emoji: '👨🏽', name: 'Homem 15', color: '#FEF3C7' },
  { id: '29', emoji: '👨🏼', name: 'Homem 16', color: '#FEF3C7' },
  { id: '30', emoji: '👨🏻', name: 'Homem 17', color: '#FEF3C7' },
];

const AVATAR_STORAGE_KEY = '@Dover:selectedAvatar';

/**
 * Salva o avatar selecionado pelo usuário
 */
export const saveSelectedAvatar = async (avatarId: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(AVATAR_STORAGE_KEY, avatarId);
    console.log('✅ Avatar salvo:', avatarId);
  } catch (error) {
    console.error('❌ Erro ao salvar avatar:', error);
    throw error;
  }
};

/**
 * Carrega o avatar selecionado pelo usuário
 */
export const getSelectedAvatar = async (): Promise<Avatar | null> => {
  try {
    const avatarId = await AsyncStorage.getItem(AVATAR_STORAGE_KEY);
    if (avatarId) {
      const avatar = AVATARS.find(a => a.id === avatarId);
      return avatar || null;
    }
    return null;
  } catch (error) {
    console.error('❌ Erro ao carregar avatar:', error);
    return null;
  }
};

/**
 * Obtém o avatar por ID
 */
export const getAvatarById = (id: string): Avatar | null => {
  return AVATARS.find(a => a.id === id) || null;
};

/**
 * Remove o avatar selecionado (volta ao padrão)
 */
export const clearSelectedAvatar = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(AVATAR_STORAGE_KEY);
    console.log('✅ Avatar removido');
  } catch (error) {
    console.error('❌ Erro ao remover avatar:', error);
    throw error;
  }
};

