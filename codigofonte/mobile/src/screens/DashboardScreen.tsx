/**
 * Dover Mobile - Tela de Dashboard
 * Tela principal pós-login com blocos de funcionalidades
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
// Importa TODAS as funções da API, incluindo a otimizada
import * as api from '../services/api';
import { Avatar, getSelectedAvatar } from '../utils/avatarUtils'; 

interface DashboardData {
  totalPedidos: number;
  totalProdutos: number;
  totalLojas: number;
  totalEstoque: number;
  totalUsuarios: number;
  pedidosPendentes: number;
  produtosBaixoEstoque: number;
}

export default function DashboardScreen() {
  const { theme, isLight, isDark, colors } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const { isAdmin } = useRoleAccess();
  const [loading, setLoading] = useState(true);
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  const [dashboardData, setDashboardData] = useState<DashboardData>({
    totalPedidos: 0,
    totalProdutos: 0,
    totalLojas: 0,
    totalEstoque: 0,
    totalUsuarios: 0,
    pedidosPendentes: 0,
    produtosBaixoEstoque: 0,
  });

  // Definir gradientes baseados no tema
  const gradientColors = [colors.gradientStart, colors.gradientEnd] as const;

  useEffect(() => {
    loadDashboardData();
    loadAvatar();
    
    // Listener para atualizar avatar quando mudar
    // @ts-ignore
    global.onAvatarChanged = (avatar: Avatar) => {
      setSelectedAvatar(avatar);
    };
    
    return () => {
      // @ts-ignore
      global.onAvatarChanged = null;
    };
  }, []);

  const loadAvatar = async () => {
    try {
      const avatar = await getSelectedAvatar();
      setSelectedAvatar(avatar);
    } catch (error) {
      console.error('Erro ao carregar avatar:', error);
    }
  };

  // ====================================================================
  // CORREÇÃO APLICADA AQUI
  // ====================================================================
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      console.log("📊 [Dashboard] A carregar dados otimizados...");
      // Faz apenas UMA chamada GraphQL otimizada
      const response = await api.getDashboardData();

      if (response.success && response.data) {
        const data = response.data;
        
        console.log("📊 [Dashboard] Dados recebidos:", data.metrics);

        // Os dados já vêm processados do 'getDashboardData'
        setDashboardData({
          totalPedidos: data.metrics.total_pedidos || 0,
          totalProdutos: data.metrics.total_produtos || 0,
          totalLojas: data.metrics.total_lojas || 0,
          totalEstoque: data.metrics.total_estoque || 0, // <-- Total de unidades
          totalUsuarios: data.metrics.total_usuarios || 0,
          pedidosPendentes: data.metrics.pedidos_pendentes || 0, // <-- Total de pendentes (Relatório)
          produtosBaixoEstoque: data.metrics.produtos_baixo_estoque || 0,
        });
      } else {
        throw new Error(response.error || t('dashboard.loadError'));
      }

    } catch (error: any) {
      console.error('Erro ao carregar dados do dashboard:', error);
      Alert.alert(t('common.error'), error.message || t('dashboard.loadError'));
    } finally {
      setLoading(false);
    }
  };
  // ====================================================================
  // FIM DA CORREÇÃO
  // ====================================================================

  const renderBlock = (
    title: string,
    icon: string,
    value: number,
    color: string,
    onPress: () => void
  ) => (
    <TouchableOpacity style={styles.block} onPress={onPress}>
      <View style={[styles.iconContainer, { backgroundColor: color }]}>
        <Text style={styles.icon}>{icon}</Text>
      </View>
      <Text style={[styles.blockTitle, isLight && styles.blockTitleLight]}>
        {title}
      </Text>
      <Text style={[styles.blockValue, isLight && styles.blockValueLight]}>
        {loading ? '...' : value}
      </Text>
    </TouchableOpacity>
  );

  const handleBlockPress = (blockName: string) => {
    if (blockName === 'Relatório') {
      // Navegar para a tela do Streamlit usando função global
      // @ts-ignore
      if (global.navigateToStreamlit) {
        // @ts-ignore
        global.navigateToStreamlit();
      } else {
        Alert.alert(
          'Erro',
          'Navegação não disponível. Tente novamente.',
          [{ text: 'OK' }]
        );
      }
    } else if (blockName === 'Usuários') {
      // Navegar para a tela de usuários usando função global
      // @ts-ignore
      if (global.navigateToUsers) {
        // @ts-ignore
        global.navigateToUsers();
      } else {
        Alert.alert(
          'Erro',
          'Navegação não disponível. Tente novamente.',
          [{ text: 'OK' }]
        );
      }
    } else if (blockName === 'Loja') {
      // Navegar para a tela de lojas usando função global
      // @ts-ignore
      if (global.navigateToStore) {
        // @ts-ignore
        global.navigateToStore();
      } else {
        Alert.alert(
          'Erro',
          'Navegação não disponível. Tente novamente.',
          [{ text: 'OK' }]
        );
      }
    } else if (blockName === 'Pedidos') {
      // Navegar para a tela de pedidos usando função global
      // @ts-ignore
      if (global.navigateToOrders) {
        // @ts-ignore
        global.navigateToOrders();
      } else {
        Alert.alert(
          'Erro',
          'Navegação não disponível. Tente novamente.',
          [{ text: 'OK' }]
        );
      }
    } else if (blockName === 'Produtos') {
      // Navegar para a tela de produtos usando função global
      console.log('🔍 Tentando navegar para Produtos...');
      console.log('🔍 global.navigateToProducts existe?', !!(global as any).navigateToProducts);
      
      // Tentar novamente após um pequeno delay se a função não estiver disponível
      const tryNavigate = () => {
        // @ts-ignore
        if (global.navigateToProducts) {
          console.log('✅ Chamando global.navigateToProducts()');
          // @ts-ignore
          global.navigateToProducts();
        } else {
          console.log('❌ global.navigateToProducts não encontrado, tentando novamente...');
          setTimeout(() => {
            // @ts-ignore
            if (global.navigateToProducts) {
              console.log('✅ Chamando global.navigateToProducts() (segunda tentativa)');
              // @ts-ignore
              global.navigateToProducts();
            } else {
              console.log('❌ global.navigateToProducts ainda não encontrado');
              Alert.alert(
                'Erro',
                'Navegação não disponível. Tente novamente.',
                [{ text: 'OK' }]
              );
            }
          }, 100);
        }
      };
      
      tryNavigate();
    } else if (blockName === 'Estoque') {
      // Navegar para a tela de estoque usando função global
      console.log('🔍 Tentando navegar para Estoque...');
      console.log('🔍 global.navigateToStock existe?', !!(global as any).navigateToStock);
      
      // Tentar novamente após um pequeno delay se a função não estiver disponível
      const tryNavigate = () => {
        // @ts-ignore
        if (global.navigateToStock) {
          console.log('✅ Chamando global.navigateToStock()');
          // @ts-ignore
          global.navigateToStock();
        } else {
          console.log('❌ global.navigateToStock não encontrado, tentando novamente...');
          setTimeout(() => {
            // @ts-ignore
            if (global.navigateToStock) {
              console.log('✅ Chamando global.navigateToStock() (segunda tentativa)');
              // @ts-ignore
              global.navigateToStock();
            } else {
              console.log('❌ global.navigateToStock ainda não encontrado');
              Alert.alert(
                'Erro',
                'Navegação não disponível. Tente novamente.',
                [{ text: 'OK' }]
              );
            }
          }, 100);
        }
      };
      
      tryNavigate();
    } else {
      Alert.alert(
        'Funcionalidade',
        `Abrindo ${blockName}...\n\nDados carregados do MongoDB!`,
        [{ text: 'OK' }]
      );
    }
  };

  if (loading) {
    return (
      <LinearGradient
        colors={gradientColors}
        style={styles.container}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      >
        <StatusBar 
          barStyle={isLight ? "dark-content" : "light-content"} 
          backgroundColor={isLight ? "#5A84AD" : "#0F172A"} 
        />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isLight ? "#5A84AD" : "#fff"} />
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            {t('common.loading')}
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar 
        barStyle={isLight ? "dark-content" : "light-content"} 
        backgroundColor={isLight ? "#5A84AD" : "#0F172A"} 
      />
      
      {/* Cabeçalho Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
              🧭 {t('common.hello')}, {user?.name || t('common.user')}!
            </Text>
            <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
              Dover
            </Text>
          </View>
          <View style={styles.headerRight}>
            <TouchableOpacity 
              style={[styles.profileButton, isLight && styles.profileButtonLight]}
              onPress={() => {
                // @ts-ignore
                if (global.navigateToAvatar) {
                  // @ts-ignore
                  global.navigateToAvatar();
                } else {
                  Alert.alert('Erro', 'Navegação não disponível.');
                }
              }}
            >
              <View style={[
                styles.profileCircle, 
                isLight && styles.profileCircleLight,
                selectedAvatar && { backgroundColor: selectedAvatar.color }
              ]}>
                {selectedAvatar ? (
                  <Text style={styles.avatarEmoji}>{selectedAvatar.emoji}</Text>
                ) : (
                  <Text style={[styles.profileInitials, isLight && styles.profileInitialsLight]}>
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>
      
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        

        {/* Grid de Blocos */}
        <View style={styles.blocksGrid}>
          {/* Usuários - Apenas ADMIN */}
          {isAdmin && renderBlock(
            t('nav.users'),
            '👥',
            dashboardData.totalUsuarios,
            '#9B59B6',
            () => handleBlockPress('Usuários')
          )}

          {renderBlock(
            t('report.title'),
            '📊',
            dashboardData.pedidosPendentes,
            '#FF6B35',
            () => handleBlockPress('Relatório')
          )}

          {renderBlock(
            t('nav.orders'),
            '📦',
            dashboardData.totalPedidos,
            '#FF6B35',
            () => handleBlockPress('Pedidos')
          )}

          {renderBlock(
            t('nav.stores'),
            '🏪',
            dashboardData.totalLojas,
            '#2E8B57',
            () => handleBlockPress('Loja')
          )}

          {renderBlock(
            t('nav.stock'),
            '📦',
            dashboardData.totalEstoque,
            '#32CD32',
            () => handleBlockPress('Estoque')
          )}

          {renderBlock(
            t('nav.products'),
            '🏷️',
            dashboardData.totalProdutos,
            '#FF4500',
            () => handleBlockPress('Produtos')
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  // Cabeçalho Fixo
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    backgroundColor: '#0F172A',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.2)',
    paddingTop: 50,
    paddingBottom: 15,
    paddingHorizontal: 20,
  },
  fixedHeaderLight: {
    backgroundColor: '#5A84AD',
    borderBottomColor: 'rgba(90, 132, 173, 0.2)',
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 2,
  },
  headerTitleLight: {
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerSubtitleLight: {
    color: 'rgba(255, 255, 255, 0.9)',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileButton: {
    padding: 4,
  },
  profileButtonLight: {
    // Mesmo estilo para tema claro
  },
  profileCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#1E293B',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#334155',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  profileCircleLight: {
    backgroundColor: '#3B82F6',
    borderColor: '#1D4ED8',
  },
  profileInitials: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileInitialsLight: {
    color: '#fff',
  },
  avatarEmoji: {
    fontSize: 28,
  },
  scrollView: {
    flex: 1,
    paddingTop: 120, // Espaço para o cabeçalho fixo
    paddingHorizontal: 20,
    paddingBottom: 150, // Espaço adicional para a barra de navegação inferior
  },
  content: {
    marginBottom: 20,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    fontSize: 16,
    marginTop: 16,
  },
  loadingTextLight: {
    color: '#333',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 20,
  },
  greeting: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  greetingLight: {
    color: '#333',
  },
  subtitle: {
    fontSize: 14,
    color: '#ccc',
    marginTop: 4,
  },
  subtitleLight: {
    color: '#666',
  },
  profileIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#333',
    borderWidth: 2,
    borderColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileIconText: {
    fontSize: 20,
    color: '#fff',
  },
  blocksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  block: {
    width: '48%',
    backgroundColor: '#1a1a2e',
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#333',
  },
  iconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 24,
  },
  blockTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
    textAlign: 'center',
  },
  blockTitleLight: {
    color: '#333',
  },
  blockValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  blockValueLight: {
    color: '#5A84AD',
  },
});