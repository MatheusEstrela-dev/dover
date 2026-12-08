/**
 * OAuth Service
 * Gerencia autenticação com provedores externos (Google, Facebook)
 * Princípio SOLID - Single Responsibility Principle
 */

import * as WebBrowser from 'expo-web-browser';
import { makeRedirectUri, ResponseType, AuthRequest } from 'expo-auth-session';
import { Platform } from 'react-native';

// Completa o fluxo de autenticação no navegador
WebBrowser.maybeCompleteAuthSession();

// ============================================
// CONFIGURAÇÕES OAUTH
// ============================================

export const OAUTH_CONFIG = {
  google: {
    // Client IDs do Google Cloud Console
    androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
    iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
    webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
    authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
    scopes: ['profile', 'email', 'openid'],
  },
  facebook: {
    // App ID do Facebook Developers
    appId: 'YOUR_FACEBOOK_APP_ID',
    authorizationEndpoint: 'https://www.facebook.com/v12.0/dialog/oauth',
    scopes: ['public_profile', 'email'],
  },
} as const;

// ============================================
// TIPOS
// ============================================

export interface OAuthUser {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: 'google' | 'facebook';
}

export interface OAuthResult {
  success: boolean;
  user?: OAuthUser;
  accessToken?: string;
  error?: string;
}

// ============================================
// FUNÇÕES AUXILIARES
// ============================================

/**
 * Gera URL de redirecionamento para o app
 */
export function getRedirectUri(): string {
  return makeRedirectUri({
    scheme: 'dover',
    path: 'auth',
  });
}

/**
 * Busca informações do usuário no Google
 */
async function fetchGoogleUserInfo(accessToken: string): Promise<any> {
  try {
    const response = await fetch('https://www.googleapis.com/userinfo/v2/me', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!response.ok) {
      throw new Error('Falha ao buscar informações do usuário');
    }

    return await response.json();
  } catch (error) {
    console.error('Erro ao buscar informações do Google:', error);
    return null;
  }
}

/**
 * Busca informações do usuário no Facebook
 */
async function fetchFacebookUserInfo(accessToken: string): Promise<any> {
  try {
    const response = await fetch(
      `https://graph.facebook.com/me?fields=id,name,email,picture&access_token=${accessToken}`
    );

    if (!response.ok) {
      throw new Error('Falha ao buscar informações do usuário');
    }

    return await response.json();
  } catch (error) {
    console.error('Erro ao buscar informações do Facebook:', error);
    return null;
  }
}

// ============================================
// FUNÇÕES DE AUTENTICAÇÃO
// ============================================

/**
 * Cria requisição OAuth para Google
 */
export function createGoogleAuthRequest(): AuthRequest {
  const redirectUri = getRedirectUri();
  const clientId =
    Platform.OS === 'android'
      ? OAUTH_CONFIG.google.androidClientId
      : Platform.OS === 'ios'
      ? OAUTH_CONFIG.google.iosClientId
      : OAUTH_CONFIG.google.webClientId;

  return new AuthRequest({
    clientId,
    scopes: OAUTH_CONFIG.google.scopes,
    redirectUri,
    responseType: ResponseType.Token,
    usePKCE: false,
  });
}

/**
 * Cria requisição OAuth para Facebook
 */
export function createFacebookAuthRequest(): AuthRequest {
  const redirectUri = getRedirectUri();

  return new AuthRequest({
    clientId: OAUTH_CONFIG.facebook.appId,
    scopes: OAUTH_CONFIG.facebook.scopes,
    redirectUri,
    responseType: ResponseType.Token,
  });
}

/**
 * Processa resultado do OAuth Google
 */
export async function processGoogleAuthResult(
  accessToken: string
): Promise<OAuthUser | null> {
  try {
    const userInfo = await fetchGoogleUserInfo(accessToken);

    if (!userInfo) {
      return null;
    }

    return {
      id: userInfo.id,
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
      provider: 'google',
    };
  } catch (error) {
    console.error('Erro ao processar resultado Google:', error);
    return null;
  }
}

/**
 * Processa resultado do OAuth Facebook
 */
export async function processFacebookAuthResult(
  accessToken: string
): Promise<OAuthUser | null> {
  try {
    const userInfo = await fetchFacebookUserInfo(accessToken);

    if (!userInfo) {
      return null;
    }

    return {
      id: userInfo.id,
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture?.data?.url,
      provider: 'facebook',
    };
  } catch (error) {
    console.error('Erro ao processar resultado Facebook:', error);
    return null;
  }
}

/**
 * Verifica se as configurações OAuth estão válidas
 */
export function isOAuthConfigured(): { google: boolean; facebook: boolean } {
  return {
    google: !OAUTH_CONFIG.google.webClientId.includes('YOUR_'),
    facebook: !OAUTH_CONFIG.facebook.appId.includes('YOUR_'),
  };
}

/**
 * Envia informações OAuth para o backend
 */
export async function sendOAuthToBackend(
  user: OAuthUser,
  accessToken: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  try {
    // Importar api service
    const api = require('./api');

    // Chamar endpoint de OAuth no backend
    const response = await api.loginWithOAuth({
      provider: user.provider,
      providerId: user.id,
      email: user.email,
      name: user.name,
      picture: user.picture,
      accessToken,
    });

    return {
      success: true,
      token: response.access_token,
    };
  } catch (error: any) {
    console.error('Erro ao enviar OAuth para backend:', error);
    return {
      success: false,
      error: error.message || 'Erro ao autenticar com backend',
    };
  }
}
