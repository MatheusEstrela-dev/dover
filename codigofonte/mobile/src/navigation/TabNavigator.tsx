/**
 * Dover Mobile - Navegação por Abas
 * Navegação customizada com tabs
 */

import { FontAwesome5, Ionicons, MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import { useRoleAccess } from '../hooks/useRoleAccess';
import AboutScreen from '../screens/AboutScreen';
import AccountDetailsScreen from '../screens/AccountDetailsScreen';
import AvatarScreen from '../screens/AvatarScreen';
import DashboardScreen from '../screens/DashboardScreen';
import OrdersScreen from '../screens/OrdersScreen';
import PreferencesScreen from '../screens/PreferencesScreen';
import ProductsScreen from '../screens/ProductsScreen';
import SubscriptionScreen from '../screens/SubscriptionScreen';
import ManualScreen from '../screens/ManualScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SearchScreen from '../screens/SearchScreen';
import StockScreen from '../screens/StockScreen';
import StoreScreen from '../screens/StoreScreen';
import StreamlitScreen from '../screens/StreamlitScreen';
import TermsScreen from '../screens/TermsScreen';
import PrivacyPolicyScreen from '../screens/PrivacyPolicyScreen';
import UsersScreen from '../screens/UsersScreen';

// Componente para ícone customizado
const TabIcon = ({ iconName, iconType, label, focused, isLight }: { 
  iconName: string; 
  iconType: 'Ionicons' | 'MaterialIcons' | 'FontAwesome5';
  label: string; 
  focused: boolean; 
  isLight: boolean; 
}) => {
  const iconColor = focused 
    ? (isLight ? '#5A84AD' : '#4A90E2')
    : (isLight ? '#666' : '#999');

  const renderIcon = () => {
    const iconProps = {
      name: iconName as any,
      size: 22,
      color: iconColor,
    };

    switch (iconType) {
      case 'Ionicons':
        return <Ionicons {...iconProps} />;
      case 'MaterialIcons':
        return <MaterialIcons {...iconProps} />;
      case 'FontAwesome5':
        return <FontAwesome5 {...iconProps} />;
      default:
        return <Ionicons {...iconProps} />;
    }
  };

  return (
    <View style={styles.tabIconContainer}>
      {renderIcon()}
      <Text style={[
        styles.tabLabel,
        focused && styles.tabLabelFocused,
        isLight && styles.tabLabelLight,
        focused && isLight && styles.tabLabelFocusedLight
      ]}>
        {label}
      </Text>
    </View>
  );
};

export default function TabNavigator() {
  const { isLight } = useTheme();
  const { t } = useLanguage();
  const { isAdmin, canAccess } = useRoleAccess();
  const [activeTab, setActiveTab] = useState('Home');

  const renderScreen = () => {
    switch (activeTab) {
      case 'Home':
        return <DashboardScreen />;
      case 'Search':
        return <SearchScreen />;
      case 'Orders':
        return <OrdersScreen />;
      case 'Products':
        return <ProductsScreen />;
      case 'Stock':
        return <StockScreen />;
      case 'Store':
        return <StoreScreen />;
      case 'Users':
        return <UsersScreen />;
      case 'Profile':
        return <ProfileScreen />;
      case 'Streamlit':
        return <StreamlitScreen />;
      case 'About':
        return <AboutScreen />;
      case 'AccountDetails':
        return <AccountDetailsScreen />;
      case 'Preferences':
        return <PreferencesScreen />;
      case 'Subscription':
        return <SubscriptionScreen />;
      case 'Manual':
        return <ManualScreen />;
      case 'Terms':
        return <TermsScreen />;
      case 'Privacy':
        return <TermsScreen />;
      case 'Avatar':
        return <AvatarScreen />;
      default:
        return <DashboardScreen />;
    }
  };

  // Função para navegar para Streamlit
  const navigateToStreamlit = () => {
    setActiveTab('Streamlit');
  };

  // Função para navegar para Usuários (somente ADMIN)
  const navigateToUsers = () => {
    if (!isAdmin) {
      Alert.alert(
        'Acesso Restrito',
        'Apenas administradores podem acessar a tela de Usuários/RH.',
        [{ text: 'OK' }]
      );
      return;
    }
    setActiveTab('Users');
  };

  // Função para navegar para Lojas
  const navigateToStore = () => {
    setActiveTab('Store');
  };

  // Função para navegar para Pedidos
  const navigateToOrders = () => {
    setActiveTab('Orders');
  };

  // Função para navegar para Produtos
  const navigateToProducts = () => {
    setActiveTab('Products');
  };

  // Função para navegar para Estoque
  const navigateToStock = () => {
    setActiveTab('Stock');
  };

  // Função para navegar para About
  const navigateToAbout = () => {
    setActiveTab('About');
  };

  // Função para navegar para AccountDetails
  const navigateToAccountDetails = () => {
    setActiveTab('AccountDetails');
  };

  // Função para navegar para Preferences
  const navigateToPreferences = () => {
    setActiveTab('Preferences');
  };

  // Função para navegar para Subscription
  const navigateToSubscription = () => {
    setActiveTab('Subscription');
  };

  // Função para navegar para Profile
  const navigateToProfile = () => {
    setActiveTab('Profile');
  };

  // Função para navegar para Manual
  const navigateToManual = () => {
    setActiveTab('Manual');
  };

  // Função para navegar para Terms
  const navigateToTerms = () => {
    setActiveTab('Terms');
  };

  // Função para navegar para Privacy
  const navigateToPrivacy = () => {
    setActiveTab('Privacy');
  };

  // Função para navegar para Avatar
  const navigateToAvatar = () => {
    setActiveTab('Avatar');
  };

  // Função para navegar para Home/Dashboard
  const navigateToHome = () => {
    setActiveTab('Home');
  };

  // Expor as funções de navegação globalmente
  React.useEffect(() => {
    console.log('🔧 TabNavigator: Expondo funções globais...');
    // @ts-ignore
    global.navigateToHome = navigateToHome;
    // @ts-ignore
    global.navigateToStreamlit = navigateToStreamlit;
    // @ts-ignore
    global.navigateToUsers = navigateToUsers;
    // @ts-ignore
    global.navigateToStore = navigateToStore;
    // @ts-ignore
    global.navigateToOrders = navigateToOrders;
    // @ts-ignore
    global.navigateToProducts = navigateToProducts;
    // @ts-ignore
    global.navigateToStock = navigateToStock;
    // @ts-ignore
    global.navigateToAbout = navigateToAbout;
    // @ts-ignore
    global.navigateToAccountDetails = navigateToAccountDetails;
      // @ts-ignore
      global.navigateToPreferences = navigateToPreferences;
      // @ts-ignore
      global.navigateToSubscription = navigateToSubscription;
      // @ts-ignore
      global.navigateToProfile = navigateToProfile;
      // @ts-ignore
      global.navigateToManual = navigateToManual;
      // @ts-ignore
      global.navigateToTerms = navigateToTerms;
      // @ts-ignore
      global.navigateToPrivacy = navigateToPrivacy;
      // @ts-ignore
      global.navigateToAvatar = navigateToAvatar;
      console.log('✅ TabNavigator: Funções globais expostas:', {
      navigateToStreamlit: !!global.navigateToStreamlit,
      navigateToUsers: !!global.navigateToUsers,
      navigateToStore: !!global.navigateToStore,
      navigateToOrders: !!global.navigateToOrders,
      navigateToProducts: !!global.navigateToProducts,
      navigateToStock: !!global.navigateToStock,
      navigateToAbout: !!global.navigateToAbout,
      navigateToTerms: !!global.navigateToTerms,
      navigateToPrivacy: !!global.navigateToPrivacy,
    });
  }, []);

  return (
    <View style={styles.container}>
      {/* Conteúdo da tela */}
      <View style={styles.screenContainer}>
        {renderScreen()}
      </View>
      
      {/* Barra de navegação inferior com SafeArea */}
      <SafeAreaView
        edges={['bottom']}
        style={[styles.tabBarContainer, isLight && styles.tabBarContainerLight]}
      >
        <View style={[styles.tabBar, isLight && styles.tabBarLight]}>
          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab('Home')}
          >
            <TabIcon
              iconName="home"
              iconType="Ionicons"
              label={t('nav.home')}
              focused={activeTab === 'Home'}
              isLight={isLight}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab('Search')}
          >
            <TabIcon
              iconName="search"
              iconType="Ionicons"
              label={t('nav.search')}
              focused={activeTab === 'Search'}
              isLight={isLight}
            />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.tabButton}
            onPress={() => setActiveTab('Profile')}
          >
            <TabIcon
              iconName="person"
              iconType="Ionicons"
              label={t('nav.profile')}
              focused={activeTab === 'Profile'}
              isLight={isLight}
            />
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
  },
  tabBarContainer: {
    backgroundColor: '#1a1a2e',
    borderTopColor: '#333',
    borderTopWidth: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: -2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  tabBarContainerLight: {
    backgroundColor: '#f8f9fa',
    borderTopColor: '#e9ecef',
    shadowColor: '#000',
    shadowOpacity: 0.1,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  tabBarLight: {
    // Estilos adicionais para tema claro se necessário
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginHorizontal: 4,
  },
  tabIconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    paddingHorizontal: 8,
    minWidth: 60,
  },
  tabIcon: {
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  tabLabelLight: {
    color: '#666',
  },
  tabLabelFocused: {
    color: '#4A90E2',
    fontWeight: 'bold',
  },
  tabLabelFocusedLight: {
    color: '#5A84AD',
  },
});
