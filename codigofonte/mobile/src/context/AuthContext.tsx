/**
 * Dover Mobile - Context de Autenticação
 * Gerencia estado global de autenticação
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as LocalAuthentication from 'expo-local-authentication';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import * as api from '../services/api';

interface User {
  id: string;
  name: string;
  email: string;
  username?: string;
  role: 'admin' | 'user';
}

interface AuthContextData {
  signed: boolean;
  user: User | null;
  loading: boolean;
  signIn: (username: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (data: api.RegisterData) => Promise<void>;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Carregar dados do usuário ao iniciar app
    loadStorageData();
  }, []);

  async function loadStorageData() {
    try {
      // Verificar se sessão automática está ativada
      const autoSession = await AsyncStorage.getItem('@Dover:autoSession');
      const shouldRestoreSession = autoSession !== 'false'; // Padrão: true

      if (!shouldRestoreSession) {
        // Se sessão automática está desativada, limpar dados
        await AsyncStorage.removeItem('@Dover:token');
        await AsyncStorage.removeItem('@Dover:user');
        setLoading(false);
        return;
      }

      const storedToken = await AsyncStorage.getItem('@Dover:token');
      const storedUser = await AsyncStorage.getItem('@Dover:user');
      const biometricEnabled = await AsyncStorage.getItem('@Dover:biometricEnabled');

      if (storedToken && storedUser) {
        // Se biometria está ativada, solicitar autenticação antes de restaurar sessão
        if (biometricEnabled === 'true') {
          try {
            // Verificar se o módulo está disponível
            if (!LocalAuthentication || typeof LocalAuthentication.hasHardwareAsync !== 'function') {
              console.warn('⚠️ Módulo de biometria não disponível');
              // Continuar sem biometria
            } else {
              const hasHardware = await LocalAuthentication.hasHardwareAsync();
              const isEnrolled = await LocalAuthentication.isEnrolledAsync();

              if (hasHardware && isEnrolled) {
                const result = await LocalAuthentication.authenticateAsync({
                  promptMessage: 'Autentique-se para continuar',
                  cancelLabel: 'Cancelar',
                });

                if (!result.success) {
                  // Usuário cancelou ou falhou - não restaurar sessão
                  await AsyncStorage.removeItem('@Dover:token');
                  await AsyncStorage.removeItem('@Dover:user');
                  setLoading(false);
                  return;
                }
              }
            }
          } catch (error: any) {
            console.error('Erro na autenticação biométrica:', error);
            // Se falhar, ainda permite login normal (não bloquear o app)
          }
        }

        api.setAuthToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  async function signIn(username: string, password: string) {
    try {
      const response = await api.login(username, password);

      // Verificar se o token existe
      const token = response.accessToken || response.access_token;
      if (!token) {
        throw new Error('Token não recebido do servidor');
      }

      // Buscar dados completos do usuário
      const userData = await api.getCurrentUser();

      // Salvar token e usuário
      await AsyncStorage.setItem('@Dover:token', token);
      await AsyncStorage.setItem('@Dover:user', JSON.stringify(userData));

      api.setAuthToken(token);
      setUser(userData);
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao fazer login');
    }
  }

  async function signOut() {
    await AsyncStorage.removeItem('@Dover:token');
    await AsyncStorage.removeItem('@Dover:user');

    api.setAuthToken(null);
    setUser(null);
  }

  async function signUp(data: api.RegisterData) {
    try {
      const response = await api.register(data);
      
      // Verificar se o registro foi bem-sucedido
      // Não fazer login automático - apenas registrar o usuário
      // O usuário precisará fazer login manualmente após o cadastro
      if (!response) {
        throw new Error('Resposta inválida do servidor');
      }
      
      // Verificar se há erros na resposta
      if (response.user) {
        console.log('✅ Usuário registrado com sucesso:', response.user.email);
        // Não salvar token nem fazer login - apenas confirmar que o registro foi bem-sucedido
        return;
      } else {
        throw new Error('Dados do usuário não recebidos na resposta');
      }
    } catch (error: any) {
      throw new Error(error.message || 'Erro ao registrar');
    }
  }

  return (
    <AuthContext.Provider
      value={{
        signed: !!user,
        user,
        loading,
        signIn,
        signOut,
        signUp,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de AuthProvider');
  }

  return context;
}
