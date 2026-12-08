/**
 * Dover Mobile - Context de Tema
 * Gerencia alternância entre tema claro e escuro
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { getThemeColors, ThemeColors } from './ThemeColors';

export type Theme = 'light' | 'dark';

interface ThemeContextData {
  theme: Theme;
  toggleTheme: () => void;
  isLight: boolean;
  isDark: boolean;
  colors: ThemeColors;
}

const ThemeContext = createContext<ThemeContextData>({} as ThemeContextData);

interface ThemeProviderProps {
  children: ReactNode;
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>('dark'); // Tema padrão: escuro

  useEffect(() => {
    // Carregar tema salvo ao iniciar
    loadSavedTheme();
  }, []);

  const loadSavedTheme = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('@Dover:theme');
      if (savedTheme && (savedTheme === 'light' || savedTheme === 'dark')) {
        setTheme(savedTheme as Theme);
      }
    } catch (error) {
      console.error('Erro ao carregar tema:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme: Theme = theme === 'light' ? 'dark' : 'light';
      setTheme(newTheme);
      
      // Salvar tema no AsyncStorage
      await AsyncStorage.setItem('@Dover:theme', newTheme);
      
      console.log(`🎨 Tema alterado para: ${newTheme}`);
    } catch (error) {
      console.error('Erro ao salvar tema:', error);
    }
  };

  const colors = getThemeColors(theme === 'light');

  return (
    <ThemeContext.Provider
      value={{
        theme,
        toggleTheme,
        isLight: theme === 'light',
        isDark: theme === 'dark',
        colors,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  }

  return context;
}
