/**
 * useOAuth Hook
 * Hook customizado para autenticação OAuth (Google e Facebook)
 * Princípio DRY - Don't Repeat Yourself
 */

import { useState, useEffect } from 'react';
import * as Google from 'expo-auth-session/providers/google';
import * as Facebook from 'expo-auth-session/providers/facebook';
import * as WebBrowser from 'expo-web-browser';
import {
  OAUTH_CONFIG,
  processGoogleAuthResult,
  processFacebookAuthResult,
  sendOAuthToBackend,
  OAuthUser,
  getRedirectUri,
} from '../services/oauth.service';
import { Platform } from 'react-native';

// Completa o fluxo de autenticação no navegador
WebBrowser.maybeCompleteAuthSession();

export interface UseOAuthResult {
  // Google
  googleLogin: () => Promise<void>;
  googleLoading: boolean;
  googleUser: OAuthUser | null;
  googleError: string | null;

  // Facebook
  facebookLogin: () => Promise<void>;
  facebookLoading: boolean;
  facebookUser: OAuthUser | null;
  facebookError: string | null;
}

/**
 * Hook para autenticação OAuth
 */
export function useOAuth(onSuccess?: (user: OAuthUser, backendToken: string) => void): UseOAuthResult {
  // Estados Google
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleUser, setGoogleUser] = useState<OAuthUser | null>(null);
  const [googleError, setGoogleError] = useState<string | null>(null);

  // Estados Facebook
  const [facebookLoading, setFacebookLoading] = useState(false);
  const [facebookUser, setFacebookUser] = useState<OAuthUser | null>(null);
  const [facebookError, setFacebookError] = useState<string | null>(null);

  // Configurar cliente Google
  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    clientId:
      Platform.OS === 'android'
        ? OAUTH_CONFIG.google.androidClientId
        : Platform.OS === 'ios'
        ? OAUTH_CONFIG.google.iosClientId
        : OAUTH_CONFIG.google.webClientId,
    redirectUri: getRedirectUri(),
    scopes: OAUTH_CONFIG.google.scopes,
  });

  // Configurar cliente Facebook
  const [facebookRequest, facebookResponse, facebookPromptAsync] = Facebook.useAuthRequest({
    clientId: OAUTH_CONFIG.facebook.appId,
    redirectUri: getRedirectUri(),
    scopes: OAUTH_CONFIG.facebook.scopes,
  });

  // Processar resposta do Google
  useEffect(() => {
    if (googleResponse?.type === 'success') {
      handleGoogleSuccess(googleResponse.authentication?.accessToken || '');
    } else if (googleResponse?.type === 'error') {
      setGoogleError('Erro ao fazer login com Google');
      setGoogleLoading(false);
    } else if (googleResponse?.type === 'cancel') {
      setGoogleError('Login cancelado pelo usuário');
      setGoogleLoading(false);
    }
  }, [googleResponse]);

  // Processar resposta do Facebook
  useEffect(() => {
    if (facebookResponse?.type === 'success') {
      handleFacebookSuccess(facebookResponse.authentication?.accessToken || '');
    } else if (facebookResponse?.type === 'error') {
      setFacebookError('Erro ao fazer login com Facebook');
      setFacebookLoading(false);
    } else if (facebookResponse?.type === 'cancel') {
      setFacebookError('Login cancelado pelo usuário');
      setFacebookLoading(false);
    }
  }, [facebookResponse]);

  /**
   * Processar sucesso do Google
   */
  const handleGoogleSuccess = async (accessToken: string) => {
    try {
      console.log('✅ Google OAuth bem-sucedido!');

      // Obter informações do usuário
      const user = await processGoogleAuthResult(accessToken);

      if (!user) {
        setGoogleError('Falha ao obter informações do usuário');
        setGoogleLoading(false);
        return;
      }

      setGoogleUser(user);

      // Enviar para backend
      const backendResult = await sendOAuthToBackend(user, accessToken);

      if (!backendResult.success || !backendResult.token) {
        setGoogleError(backendResult.error || 'Erro ao autenticar com backend');
        setGoogleLoading(false);
        return;
      }

      // Chamar callback de sucesso
      if (onSuccess) {
        onSuccess(user, backendResult.token);
      }

      setGoogleLoading(false);
    } catch (error: any) {
      console.error('Erro ao processar Google OAuth:', error);
      setGoogleError(error.message || 'Erro desconhecido');
      setGoogleLoading(false);
    }
  };

  /**
   * Processar sucesso do Facebook
   */
  const handleFacebookSuccess = async (accessToken: string) => {
    try {
      console.log('✅ Facebook OAuth bem-sucedido!');

      // Obter informações do usuário
      const user = await processFacebookAuthResult(accessToken);

      if (!user) {
        setFacebookError('Falha ao obter informações do usuário');
        setFacebookLoading(false);
        return;
      }

      setFacebookUser(user);

      // Enviar para backend
      const backendResult = await sendOAuthToBackend(user, accessToken);

      if (!backendResult.success || !backendResult.token) {
        setFacebookError(backendResult.error || 'Erro ao autenticar com backend');
        setFacebookLoading(false);
        return;
      }

      // Chamar callback de sucesso
      if (onSuccess) {
        onSuccess(user, backendResult.token);
      }

      setFacebookLoading(false);
    } catch (error: any) {
      console.error('Erro ao processar Facebook OAuth:', error);
      setFacebookError(error.message || 'Erro desconhecido');
      setFacebookLoading(false);
    }
  };

  /**
   * Iniciar login com Google
   */
  const googleLogin = async () => {
    setGoogleLoading(true);
    setGoogleError(null);
    setGoogleUser(null);

    try {
      await googlePromptAsync();
    } catch (error: any) {
      console.error('Erro ao iniciar Google OAuth:', error);
      setGoogleError(error.message || 'Erro ao iniciar login');
      setGoogleLoading(false);
    }
  };

  /**
   * Iniciar login com Facebook
   */
  const facebookLogin = async () => {
    setFacebookLoading(true);
    setFacebookError(null);
    setFacebookUser(null);

    try {
      await facebookPromptAsync();
    } catch (error: any) {
      console.error('Erro ao iniciar Facebook OAuth:', error);
      setFacebookError(error.message || 'Erro ao iniciar login');
      setFacebookLoading(false);
    }
  };

  return {
    googleLogin,
    googleLoading,
    googleUser,
    googleError,

    facebookLogin,
    facebookLoading,
    facebookUser,
    facebookError,
  };
}
