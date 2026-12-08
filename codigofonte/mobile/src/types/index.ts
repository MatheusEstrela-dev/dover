/**
 * Shared Types and Interfaces
 * Centraliza definições de tipos para evitar duplicação
 * Princípio SOLID - Interface Segregation Principle
 */

// ============================================
// AUTENTICAÇÃO
// ============================================
export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  username: string;
  email: string;
  password: string;
  nome?: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user?: User;
}

// ============================================
// USUÁRIO
// ============================================
export interface User {
  id: string;
  username: string;
  email: string;
  nome?: string;
  createdAt?: string;
  updatedAt?: string;
}

// ============================================
// LOJA
// ============================================
export interface Store {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  cep?: string;
  status: string;
  coordinates: Coordinates;
}

export interface StoreFormData {
  name: string;
  cep: string;
  rua: string;
  numero: string;
  cidade: string;
  estado: string;
}

export interface StoreInput {
  name: string;
  cep: string;
  rua: string;
  numero: string | null;
  cidade: string;
  estado: string;
}

// ============================================
// PRODUTO
// ============================================
export interface Product {
  id: string;
  nome: string;
  descricao?: string;
  preco: number;
  estoque: number;
  categoria?: string;
  imagem?: string;
  ativo: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductInput {
  nome: string;
  descricao?: string;
  preco: number;
  estoque: number;
  categoria?: string;
  imagem?: string;
  ativo?: boolean;
}

// ============================================
// PEDIDO
// ============================================
export interface Order {
  id: string;
  numero: string;
  cliente: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt?: string;
}

export interface OrderItem {
  id: string;
  produto: Product;
  quantidade: number;
  preco_unitario: number;
  subtotal: number;
}

export type OrderStatus = 'pendente' | 'processando' | 'enviado' | 'entregue' | 'cancelado';

// ============================================
// ESTOQUE
// ============================================
export interface Stock {
  id: string;
  produto: Product;
  quantidade: number;
  loja?: Store;
  ultimaAtualizacao: string;
}

export interface StockAdjustment {
  produto_id: string;
  quantidade: number;
  tipo: 'add' | 'subtract' | 'set';
  motivo?: string;
}

// ============================================
// COORDENADAS
// ============================================
export interface Coordinates {
  lat: number;
  lng: number;
}

// ============================================
// PAGINAÇÃO
// ============================================
export interface PaginationInput {
  page: number;
  perPage: number;
}

export interface PaginationInfo {
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  items: T[];
  pagination: PaginationInfo;
}

// ============================================
// THEME
// ============================================
export type ThemeMode = 'light' | 'dark';

export interface ThemeColors {
  primary: string;
  secondary: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  error: string;
  success: string;
  warning: string;
  info: string;
}

// ============================================
// NAVIGATION
// ============================================
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

export type TabParamList = {
  Home: undefined;
  Search: undefined;
  Profile: undefined;
  Orders: undefined;
  Products: undefined;
  Stock: undefined;
  Store: undefined;
  Users: undefined;
  Streamlit: undefined;
  About: undefined;
  Preferences: undefined;
};
