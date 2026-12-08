/**
 * Dover Mobile - Cores do Tema
 * Sistema de cores global para temas claro e escuro
 */

export interface ThemeColors {
  // Cores do Gradiente
  gradientStart: string;
  gradientEnd: string;
  
  // Cores de Fundo
  background: string;
  surface: string;
  card: string;
  
  // Cores de Texto
  text: string;
  textSecondary: string;
  textMuted: string;
  
  // Cores de Interface
  primary: string;
  secondary: string;
  accent: string;
  
  // Cores de Status
  success: string;
  warning: string;
  error: string;
  info: string;
  
  // Cores de Borda
  border: string;
  borderLight: string;
  
  // Cores de Sombra
  shadow: string;
  shadowLight: string;
}

export const lightThemeColors: ThemeColors = {
  // Gradiente Claro
  gradientStart: '#5A84AD',
  gradientEnd: '#DADADA',
  
  // Fundo
  background: '#F8F9FA',
  surface: '#FFFFFF',
  card: '#FFFFFF',
  
  // Texto
  text: '#333333',
  textSecondary: '#666666',
  textMuted: '#999999',
  
  // Interface
  primary: '#5A84AD',
  secondary: '#6C757D',
  accent: '#007BFF',
  
  // Status
  success: '#28A745',
  warning: '#FFC107',
  error: '#DC3545',
  info: '#17A2B8',
  
  // Borda
  border: '#DEE2E6',
  borderLight: '#E9ECEF',
  
  // Sombra
  shadow: 'rgba(0, 0, 0, 0.1)',
  shadowLight: 'rgba(0, 0, 0, 0.05)',
};

export const darkThemeColors: ThemeColors = {
  // Gradiente Escuro
  gradientStart: '#0F172A',
  gradientEnd: '#19334C',
  
  // Fundo
  background: '#0F172A',
  surface: '#1E293B',
  card: '#334155',
  
  // Texto
  text: '#FFFFFF',
  textSecondary: '#E2E8F0',
  textMuted: '#94A3B8',
  
  // Interface
  primary: '#3B82F6',
  secondary: '#64748B',
  accent: '#06B6D4',
  
  // Status
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#06B6D4',
  
  // Borda
  border: '#475569',
  borderLight: '#64748B',
  
  // Sombra
  shadow: 'rgba(0, 0, 0, 0.3)',
  shadowLight: 'rgba(0, 0, 0, 0.1)',
};

export const getThemeColors = (isLight: boolean): ThemeColors => {
  return isLight ? lightThemeColors : darkThemeColors;
};
