/**
 * Dover Mobile - Context de Idioma
 * Gerencia idioma global da aplicação
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { translations, TranslationKeys } from './translations';

export type Language = 'pt-BR' | 'en-US' | 'es-ES';

interface LanguageContextData {
  language: Language;
  setLanguage: (lang: Language) => Promise<void>;
  t: (key: TranslationKeys) => string;
  getLanguageName: (code: Language) => string;
}

const LanguageContext = createContext<LanguageContextData>({} as LanguageContextData);

interface LanguageProviderProps {
  children: ReactNode;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('pt-BR'); // Idioma padrão: Português

  useEffect(() => {
    // Carregar idioma salvo ao iniciar
    loadSavedLanguage();
  }, []);

  const loadSavedLanguage = async () => {
    try {
      const savedLanguage = await AsyncStorage.getItem('@Dover:language');
      if (savedLanguage && (savedLanguage === 'pt-BR' || savedLanguage === 'en-US' || savedLanguage === 'es-ES')) {
        setLanguageState(savedLanguage as Language);
      }
    } catch (error) {
      console.error('Erro ao carregar idioma:', error);
    }
  };

  const setLanguage = async (lang: Language) => {
    try {
      setLanguageState(lang);
      
      // Salvar idioma no AsyncStorage
      await AsyncStorage.setItem('@Dover:language', lang);
      
      console.log(`🌍 Idioma alterado para: ${lang}`);
    } catch (error) {
      console.error('Erro ao salvar idioma:', error);
    }
  };

  const t = (key: TranslationKeys): string => {
    return translations[language][key] || translations['pt-BR'][key] || key;
  };

  const getLanguageName = (code: Language): string => {
    const names: { [key in Language]: string } = {
      'pt-BR': 'Português (Brasil)',
      'en-US': 'English (US)',
      'es-ES': 'Español (España)',
    };
    return names[code] || 'Português (Brasil)';
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        getLanguageName,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage() {
  const context = useContext(LanguageContext);

  if (!context) {
    throw new Error('useLanguage deve ser usado dentro de LanguageProvider');
  }

  return context;
}

