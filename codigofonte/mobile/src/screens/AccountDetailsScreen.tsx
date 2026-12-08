import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

interface UserDetails {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
  lastLogin: string;
  totalOrders: number;
  totalSpent: number;
  preferences: {
    theme: string;
    notifications: boolean;
    language: string;
  };
}

export default function AccountDetailsScreen() {
  const { isLight } = useTheme();
  const { user } = useAuth();
  const [userDetails, setUserDetails] = useState<UserDetails | null>(null);
  const [loading, setLoading] = useState(true);

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA']
    : ['#0F172A', '#19334C'];

  useEffect(() => {
    loadUserDetails();
  }, []);

  const loadUserDetails = async () => {
    try {
      setLoading(true);
      
      // Simular dados do usuário (em produção, viria da API)
      const mockUserDetails: UserDetails = {
        id: user?.id || '1',
        name: user?.name || 'Usuário Admin',
        email: user?.email || 'admin@dover.com',
        role: user?.role || 'admin',
        isActive: true,
        createdAt: '2024-01-15T10:30:00Z',
        lastLogin: new Date().toISOString(),
        totalOrders: 47,
        totalSpent: 12580.50,
        preferences: {
          theme: isLight ? 'Claro' : 'Escuro',
          notifications: true,
          language: 'Português'
        }
      };

      setUserDetails(mockUserDetails);
    } catch (error) {
      console.error('Erro ao carregar detalhes do usuário:', error);
      Alert.alert('Erro', 'Não foi possível carregar os detalhes da conta');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const renderInfoCard = (title: string, value: string, icon: string, color: string) => (
    <View key={title} style={[styles.infoCard, isLight && styles.infoCardLight]}>
      <View style={styles.infoHeader}>
        <Text style={[styles.infoIcon, { color }]}>{icon}</Text>
        <Text style={[styles.infoTitle, isLight && styles.infoTitleLight]}>
          {title}
        </Text>
      </View>
      <Text style={[styles.infoValue, isLight && styles.infoValueLight]}>
        {value}
      </Text>
    </View>
  );

  if (loading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            Carregando detalhes da conta...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <StatusBar 
        barStyle={isLight ? "dark-content" : "light-content"} 
        backgroundColor={gradientColors[0]} 
      />

      {/* Header Fixo */}
      <View style={[
        styles.fixedHeader, 
        { backgroundColor: gradientColors[0] },
        isLight && styles.fixedHeaderLight
      ]}>
        <Text style={[styles.title, isLight && styles.titleLight]}>
          📋 Detalhes da Conta
        </Text>
        <Text style={[styles.subtitle, isLight && styles.subtitleLight]}>
          Informações gerais e dados pessoais
        </Text>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Informações Pessoais */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
              👤 Informações Pessoais
            </Text>
            
            {userDetails && (
              <>
                {renderInfoCard(
                  'Nome Completo',
                  userDetails.name,
                  '👤',
                  '#4A90E2'
                )}
                
                {renderInfoCard(
                  'Email',
                  userDetails.email,
                  '📧',
                  '#E4405F'
                )}
                
                {renderInfoCard(
                  'Função',
                  userDetails.role.charAt(0).toUpperCase() + userDetails.role.slice(1),
                  '🎯',
                  '#0077B5'
                )}
                
                {renderInfoCard(
                  'Status',
                  userDetails.isActive ? 'Ativo' : 'Inativo',
                  '✅',
                  userDetails.isActive ? '#25D366' : '#FF6B6B'
                )}
              </>
            )}
          </View>

          {/* Estatísticas da Conta */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
              📊 Estatísticas da Conta
            </Text>
            
            {userDetails && (
              <>
                {renderInfoCard(
                  'Total de Pedidos',
                  userDetails.totalOrders.toString(),
                  '📦',
                  '#9B59B6'
                )}
                
                {renderInfoCard(
                  'Valor Total Gasto',
                  formatCurrency(userDetails.totalSpent),
                  '💰',
                  '#F39C12'
                )}
                
                {renderInfoCard(
                  'Data de Criação',
                  formatDate(userDetails.createdAt),
                  '📅',
                  '#34495E'
                )}
                
                {renderInfoCard(
                  'Último Login',
                  formatDate(userDetails.lastLogin),
                  '🕒',
                  '#27AE60'
                )}
              </>
            )}
          </View>

          {/* Preferências */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
              ⚙️ Preferências
            </Text>
            
            {userDetails && (
              <>
                {renderInfoCard(
                  'Tema Atual',
                  userDetails.preferences.theme,
                  '🎨',
                  isLight ? '#5A84AD' : '#0F172A'
                )}
                
                {renderInfoCard(
                  'Notificações',
                  userDetails.preferences.notifications ? 'Ativadas' : 'Desativadas',
                  '🔔',
                  userDetails.preferences.notifications ? '#25D366' : '#FF6B6B'
                )}
                
                {renderInfoCard(
                  'Idioma',
                  userDetails.preferences.language,
                  '🌐',
                  '#3498DB'
                )}
              </>
            )}
          </View>

          {/* Informações Técnicas */}
          <View style={[styles.footerCard, isLight && styles.footerCardLight]}>
            <Text style={[styles.footerTitle, isLight && styles.footerTitleLight]}>
              💡 Informações Técnicas
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              ID da Conta: {userDetails?.id || 'N/A'}
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              Versão do App: 1.0.0
            </Text>
            <Text style={[styles.footerText, isLight && styles.footerTextLight]}>
              Última Atualização: {formatDate(new Date().toISOString())}
            </Text>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingTop: Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 40) + 100 // StatusBar + altura do header fixo
      : 140, // iOS: 60 (status bar) + 80 (header)
    paddingBottom: 40,
    flexGrow: 1, // Expande o conteúdo até o final
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#fff',
    textAlign: 'center',
  },
  loadingTextLight: {
    color: '#5A84AD',
  },
  // Header Fixo
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 40) : 60,
    paddingHorizontal: 20,
    paddingBottom: 15,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  fixedHeaderLight: {
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 8,
  },
  titleLight: {
    color: '#5A84AD',
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
  },
  subtitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  sectionTitleLight: {
    color: '#5A84AD',
  },
  infoCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  infoCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  infoIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  infoTitleLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginLeft: 26,
  },
  infoValueLight: {
    color: '#5A84AD',
  },
  footerCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  footerCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  footerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  footerTitleLight: {
    color: '#5A84AD',
  },
  footerText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    textAlign: 'center',
    marginBottom: 4,
  },
  footerTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
});
