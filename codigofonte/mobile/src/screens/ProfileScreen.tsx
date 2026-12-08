/**
 * Dover Mobile - Tela de Perfil
 * Interface moderna baseada nas referências
 */

import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
    Alert,
    Modal,
    StatusBar,
    StyleSheet,
    Text,
    TouchableOpacity,
    View
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

export default function ProfileScreen() {
  const { isLight } = useTheme();
  const { t } = useLanguage();
  const { user, signOut } = useAuth();
  const [showLogoutModal, setShowLogoutModal] = React.useState(false);

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  const handleLogout = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = () => {
    setShowLogoutModal(false);
    signOut();
  };

  const handleCancelLogout = () => {
    setShowLogoutModal(false);
  };

  const handleMenuPress = (menuItem: string) => {
    if (menuItem === 'Sobre') {
      // Navegar para a tela About (Easter Egg)
      if ((global as any).navigateToAbout) {
        (global as any).navigateToAbout();
      } else {
        Alert.alert('Erro', 'Navegação não disponível');
      }
    } else if (menuItem === 'Detalhes da conta') {
      // Navegar para a tela AccountDetails
      if ((global as any).navigateToAccountDetails) {
        (global as any).navigateToAccountDetails();
      } else {
        Alert.alert('Erro', 'Navegação não disponível');
      }
    } else if (menuItem === 'Preferências') {
      // Navegar para a tela de Preferências
      if ((global as any).navigateToPreferences) {
        (global as any).navigateToPreferences();
      } else {
        Alert.alert('Erro', 'Navegação não disponível');
      }
    } else if (menuItem === 'Assinatura') {
      // Navegar para a tela de Assinatura
      if ((global as any).navigateToSubscription) {
        (global as any).navigateToSubscription();
      } else {
        Alert.alert('Erro', 'Navegação não disponível');
      }
    } else if (menuItem === 'Privacidade') {
      // Navegar para a tela de Manual
      if ((global as any).navigateToManual) {
        (global as any).navigateToManual();
      } else {
        Alert.alert('Erro', 'Navegação não disponível');
      }
    } else {
      Alert.alert(
        menuItem,
        'Funcionalidade em desenvolvimento',
        [{ text: 'OK' }]
      );
    }
  };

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
      
      <View style={styles.content}>
        {/* Header com Avatar e Nome */}
        <View style={styles.profileHeader}>
          <View style={[styles.avatarContainer, isLight && styles.avatarContainerLight]}>
            <Text style={styles.avatarText}>
              {user?.name?.charAt(0)?.toUpperCase() || 'U'}
            </Text>
          </View>
          
          <View style={styles.userInfo}>
            <Text style={[styles.userName, isLight && styles.userNameLight]}>
              {user?.name || t('common.user')}
            </Text>
          </View>
        </View>

        {/* Seção de Menu */}
        <View style={styles.menuSection}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('profile.settings')}
          </Text>
          
          <View style={[styles.menuContainer, isLight && styles.menuContainerLight]}>
            <TouchableOpacity 
              style={[styles.menuItem, isLight && styles.menuItemLight]}
              onPress={() => handleMenuPress('Detalhes da conta')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, isLight && styles.menuIconLight]}>
                  <Text style={styles.menuIconText}>🔗</Text>
                </View>
                <Text style={[styles.menuText, isLight && styles.menuTextLight]}>
                  {t('profile.accountDetails')}
                </Text>
              </View>
              <Text style={[styles.menuArrow, isLight && styles.menuArrowLight]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, isLight && styles.menuItemLight]}
              onPress={() => handleMenuPress('Preferências')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, isLight && styles.menuIconLight]}>
                  <Text style={styles.menuIconText}>⚙️</Text>
                </View>
                <Text style={[styles.menuText, isLight && styles.menuTextLight]}>
                  {t('profile.preferences')}
                </Text>
              </View>
              <Text style={[styles.menuArrow, isLight && styles.menuArrowLight]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, isLight && styles.menuItemLight]}
              onPress={() => handleMenuPress('Privacidade')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, isLight && styles.menuIconLight]}>
                  <Text style={styles.menuIconText}>📖</Text>
                </View>
                <Text style={[styles.menuText, isLight && styles.menuTextLight]}>
                  {t('profile.privacyManual')}
                </Text>
              </View>
              <Text style={[styles.menuArrow, isLight && styles.menuArrowLight]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, isLight && styles.menuItemLight]}
              onPress={() => handleMenuPress('Assinatura')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, isLight && styles.menuIconLight]}>
                  <Text style={styles.menuIconText}>💳</Text>
                </View>
                <Text style={[styles.menuText, isLight && styles.menuTextLight]}>
                  {t('profile.subscription')}
                </Text>
              </View>
              <Text style={[styles.menuArrow, isLight && styles.menuArrowLight]}>›</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.menuItem, isLight && styles.menuItemLight]}
              onPress={() => handleMenuPress('Sobre')}
            >
              <View style={styles.menuItemLeft}>
                <View style={[styles.menuIcon, isLight && styles.menuIconLight]}>
                  <Text style={styles.menuIconText}>!</Text>
                </View>
                <Text style={[styles.menuText, isLight && styles.menuTextLight]}>
                  {t('profile.about')}
                </Text>
              </View>
              <Text style={[styles.menuArrow, isLight && styles.menuArrowLight]}>›</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Botão de Logout */}
        <View style={styles.logoutSection}>
          <TouchableOpacity 
            style={[styles.logoutButton, isLight && styles.logoutButtonLight]}
            onPress={handleLogout}
          >
            <View style={styles.logoutButtonContent}>
              <View style={[styles.logoutIcon, isLight && styles.logoutIconLight]}>
                <Text style={styles.logoutIconText}>↶</Text>
              </View>
              <Text style={styles.logoutText}>
                {t('profile.logout')}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal de Confirmação de Logout */}
      <Modal
        visible={showLogoutModal}
        transparent={true}
        animationType="fade"
        onRequestClose={handleCancelLogout}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.logoutModalContent, isLight && styles.logoutModalContentLight]}>
            <Text style={[styles.logoutModalTitle, isLight && styles.logoutModalTitleLight]}>
              {t('profile.logoutTitle')}
            </Text>
            <Text style={[styles.logoutModalMessage, isLight && styles.logoutModalMessageLight]}>
              {t('profile.logoutConfirm')}
            </Text>
            <View style={styles.logoutModalActions}>
              <TouchableOpacity
                style={[styles.logoutModalCancelButton, isLight && styles.logoutModalCancelButtonLight]}
                onPress={handleCancelLogout}
                activeOpacity={0.7}
              >
                <Text style={[styles.logoutModalCancelText, isLight && styles.logoutModalCancelTextLight]}>
                  {t('common.cancel')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.logoutModalConfirmButton}
                onPress={handleConfirmLogout}
                activeOpacity={0.8}
              >
                <Text style={styles.logoutModalConfirmText}>
                  {t('profile.logout')}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    paddingTop: 60,
  },
  
  // Header do Perfil
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  avatarContainerLight: {
    backgroundColor: '#5A84AD',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  userNameLight: {
    color: '#333',
  },

  // Seção de Menu
  menuSection: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
  },
  sectionTitleLight: {
    color: '#333',
  },
  menuContainer: {
    backgroundColor: '#2a2a3e',
    borderRadius: 12,
    overflow: 'hidden',
  },
  menuContainerLight: {
    backgroundColor: '#fff',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  menuItemLight: {
    borderBottomColor: '#ddd',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIcon: {
    width: 32,
    height: 32,
    backgroundColor: '#333',
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  menuIconLight: {
    backgroundColor: '#f0f0f0',
  },
  menuIconText: {
    fontSize: 16,
    color: '#fff',
  },
  menuText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  menuTextLight: {
    color: '#333',
  },
  menuArrow: {
    fontSize: 20,
    color: '#ccc',
  },
  menuArrowLight: {
    color: '#666',
  },

  // Seção de Logout
  logoutSection: {
    marginTop: 'auto',
    paddingBottom: 20,
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  logoutButtonLight: {
    backgroundColor: '#dc3545',
  },
  logoutButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoutIcon: {
    width: 24,
    height: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  logoutIconLight: {
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  logoutIconText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  logoutText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: 'bold',
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutModalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    width: '85%',
    maxWidth: 400,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  logoutModalContentLight: {
    backgroundColor: '#fff',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  logoutModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
  },
  logoutModalTitleLight: {
    color: '#333',
  },
  logoutModalMessage: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  logoutModalMessageLight: {
    color: '#666',
  },
  logoutModalActions: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'flex-end',
  },
  logoutModalCancelButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  logoutModalCancelButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.3)',
  },
  logoutModalCancelText: {
    color: '#4A90E2',
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  logoutModalCancelTextLight: {
    color: '#5A84AD',
  },
  logoutModalConfirmButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 8,
    backgroundColor: '#dc3545',
  },
  logoutModalConfirmText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    width: '95%',
    maxHeight: '85%',
    overflow: 'hidden',
  },
  modalContentLight: {
    backgroundColor: '#fff',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalTitleLight: {
    color: '#333',
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeButtonLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  closeButtonText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: 'bold',
  },
  closeButtonTextLight: {
    color: '#333',
  },
  modalBody: {
    flex: 1,
  },
  modalBodyContent: {
    padding: 20,
    paddingBottom: 20,
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  okButton: {
    backgroundColor: '#4A90E2',
  },
  okButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Subscription Styles
  subscriptionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  subscriptionCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  subscriptionCardTitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  subscriptionCardTitleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  subscriptionValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 4,
  },
  subscriptionValueLight: {
    color: '#4A90E2',
  },
  subscriptionPeriod: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 12,
  },
  subscriptionPeriodLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  subscriptionStatus: {
    backgroundColor: '#25D366',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  subscriptionStatusLight: {
    backgroundColor: '#25D366',
  },
  subscriptionStatusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  subscriptionSection: {
    marginBottom: 20,
  },
  subscriptionSectionLight: {
  },
  paymentMethodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  paymentMethodCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  paymentMethodLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentMethodIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  paymentMethodTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  paymentMethodTitleLight: {
    color: '#333',
  },
  paymentMethodDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  paymentMethodDescriptionLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    marginBottom: 8,
  },
  infoRowLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  infoLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  infoLabelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  infoValue: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
  },
  infoValueLight: {
    color: '#333',
  },
  // Manual Styles
  manualSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 20,
    textAlign: 'center',
  },
  manualSubtitleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  manualSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  manualSectionLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  manualSectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
  },
  manualSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    flex: 1,
  },
  manualSectionTitleLight: {
    color: '#333',
  },
  accordionIcon: {
    fontSize: 20,
    color: '#fff',
    fontWeight: 'bold',
  },
  manualSectionContent: {
    padding: 16,
    paddingTop: 0,
  },
  manualText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
  },
  manualTextLight: {
    color: '#333',
  },
  manualSubsectionTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#fff',
  },
  manualSubsectionTitleLight: {
    color: '#333',
  },
  bulletList: {
    marginTop: 12,
  },
  bulletItem: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 22,
    marginBottom: 8,
  },
  bulletItemLight: {
    color: '#333',
  },
  boldText: {
    fontWeight: 'bold',
  },
});
