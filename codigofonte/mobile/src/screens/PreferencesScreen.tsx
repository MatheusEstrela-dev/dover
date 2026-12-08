/**
 * Dover Mobile - Tela de Preferências
 * Configurações do usuário: Tema, Notificações, Idioma, etc.
 */

import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    Alert,
    Dimensions,
    Linking,
    Modal,
    Platform,
    ScrollView,
    StatusBar,
    StyleSheet,
    Switch,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
// Usar API legacy do expo-file-system para evitar problemas com nova API
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import { networkMonitor, NetworkStats } from '../services/networkMonitor';
import {
  DateFormat,
  TimeFormat,
  DATE_FORMATS,
  TIME_FORMATS,
  getDateFormat,
  getTimeFormat,
  saveDateFormat,
  saveTimeFormat,
  formatDate,
  formatTime,
} from '../utils/dateTimeUtils';

const { width } = Dimensions.get('window');

export default function PreferencesScreen() {
  const { isLight, colors, toggleTheme } = useTheme();
  const { language, setLanguage, t, getLanguageName } = useLanguage();
  const { user, signOut } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [autoSession, setAutoSession] = useState(true);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showUsageDataModal, setShowUsageDataModal] = useState(false);
  const [showExportConfirmModal, setShowExportConfirmModal] = useState(false);
  const [showDeleteConfirmModal, setShowDeleteConfirmModal] = useState(false);
  const [showPrivacyPolicyModal, setShowPrivacyPolicyModal] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPrivacySettingsModal, setShowPrivacySettingsModal] = useState(false);
  const [showDateFormatModal, setShowDateFormatModal] = useState(false);
  const [showTimeFormatModal, setShowTimeFormatModal] = useState(false);
  const [networkStats, setNetworkStats] = useState<NetworkStats | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [infoModalTitle, setInfoModalTitle] = useState('');
  const [infoModalMessage, setInfoModalMessage] = useState('');
  const [selectedDateFormat, setSelectedDateFormat] = useState<DateFormat>('DD/MM/YYYY');
  const [selectedTimeFormat, setSelectedTimeFormat] = useState<TimeFormat>('HH:mm');
  
  // Configurações de Privacidade
  const [dataSharing, setDataSharing] = useState(false);
  const [analytics, setAnalytics] = useState(true);
  const [advertising, setAdvertising] = useState(false);
  const [locationTracking, setLocationTracking] = useState(false);
  const [cookies, setCookies] = useState(true);

  const gradientColors = [colors.gradientStart, colors.gradientEnd] as const;

  // Verificar disponibilidade de biometria ao carregar
  useEffect(() => {
    checkBiometricAvailability();
    loadBiometricSettings();
    loadAutoSessionSetting();
    loadNetworkStats();
    loadPrivacySettings();
    loadDateTimeFormats();
  }, []);

  const loadDateTimeFormats = async () => {
    try {
      const dateFormat = await getDateFormat();
      const timeFormat = await getTimeFormat();
      setSelectedDateFormat(dateFormat);
      setSelectedTimeFormat(timeFormat);
    } catch (error) {
      console.error('Erro ao carregar formatos de data/hora:', error);
    }
  };

  const handleDateFormatSelect = async (format: DateFormat) => {
    try {
      await saveDateFormat(format);
      setSelectedDateFormat(format);
      setShowDateFormatModal(false);
    } catch (error) {
      console.error('Erro ao salvar formato de data:', error);
      Alert.alert('Erro', 'Não foi possível salvar o formato de data.');
    }
  };

  const handleTimeFormatSelect = async (format: TimeFormat) => {
    try {
      await saveTimeFormat(format);
      setSelectedTimeFormat(format);
      setShowTimeFormatModal(false);
    } catch (error) {
      console.error('Erro ao salvar formato de hora:', error);
      Alert.alert('Erro', 'Não foi possível salvar o formato de hora.');
    }
  };

  const loadPrivacySettings = async () => {
    try {
      const dataSharingSaved = await AsyncStorage.getItem('@Dover:privacy_dataSharing');
      const analyticsSaved = await AsyncStorage.getItem('@Dover:privacy_analytics');
      const advertisingSaved = await AsyncStorage.getItem('@Dover:privacy_advertising');
      const locationSaved = await AsyncStorage.getItem('@Dover:privacy_location');
      const cookiesSaved = await AsyncStorage.getItem('@Dover:privacy_cookies');
      
      if (dataSharingSaved !== null) setDataSharing(dataSharingSaved === 'true');
      if (analyticsSaved !== null) setAnalytics(analyticsSaved === 'true');
      if (advertisingSaved !== null) setAdvertising(advertisingSaved === 'true');
      if (locationSaved !== null) setLocationTracking(locationSaved === 'true');
      if (cookiesSaved !== null) setCookies(cookiesSaved === 'true');
    } catch (error) {
      console.error('Erro ao carregar configurações de privacidade:', error);
    }
  };

  const savePrivacySetting = async (key: string, value: boolean) => {
    try {
      await AsyncStorage.setItem(`@Dover:privacy_${key}`, value.toString());
    } catch (error) {
      console.error(`Erro ao salvar configuração de privacidade ${key}:`, error);
    }
  };

  // Atualizar estatísticas periodicamente quando modal estiver aberto
  useEffect(() => {
    if (showUsageDataModal) {
      const interval = setInterval(() => {
        loadNetworkStats();
      }, 2000); // Atualizar a cada 2 segundos
      return () => clearInterval(interval);
    }
  }, [showUsageDataModal]);

  const checkBiometricAvailability = async () => {
    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      setBiometricAvailable(compatible && enrolled);
    } catch (error) {
      console.error('Erro ao verificar biometria:', error);
      setBiometricAvailable(false);
    }
  };

  const loadBiometricSettings = async () => {
    try {
      const saved = await AsyncStorage.getItem('@Dover:biometricEnabled');
      if (saved !== null) {
        setBiometricEnabled(saved === 'true');
      }
    } catch (error) {
      console.error('Erro ao carregar configuração de biometria:', error);
    }
  };

  const loadAutoSessionSetting = async () => {
    try {
      const saved = await AsyncStorage.getItem('@Dover:autoSession');
      if (saved !== null) {
        setAutoSession(saved === 'true');
      } else {
        // Padrão: true (sessão automática ativada)
        setAutoSession(true);
        await AsyncStorage.setItem('@Dover:autoSession', 'true');
      }
    } catch (error) {
      console.error('Erro ao carregar configuração de sessão automática:', error);
    }
  };

  const loadNetworkStats = async () => {
    try {
      await networkMonitor.loadStats();
      const stats = networkMonitor.getStats();
      setNetworkStats(stats);
    } catch (error) {
      console.error('Erro ao carregar estatísticas de rede:', error);
    }
  };

  const handleUsageDataPress = () => {
    loadNetworkStats();
    setShowUsageDataModal(true);
  };

  const handleClearUsageData = async () => {
    Alert.alert(
      t('usageData.clearTitle'),
      t('usageData.clearConfirm'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.confirm'),
          style: 'destructive',
          onPress: async () => {
            await networkMonitor.clearStats();
            await loadNetworkStats();
            setInfoModalTitle(t('usageData.title'));
            setInfoModalMessage(t('usageData.cleared'));
            setShowInfoModal(true);
          },
        },
      ]
    );
  };

  const handleThemeToggle = () => {
    toggleTheme();
  };

  const handleNotificationToggle = (value: boolean) => {
    setNotifications(value);
    setInfoModalTitle(t('preferences.notifications'));
    setInfoModalMessage(value ? t('messages.notificationsEnabled') : t('messages.notificationsDisabled'));
    setShowInfoModal(true);
  };

  const handleLanguageChange = () => {
    setShowLanguageModal(true);
  };

  const handleSoundNotifications = async () => {
    try {
      if (Platform.OS === 'android') {
        // Abrir configurações de som do Android
        await Linking.openSettings();
      } else if (Platform.OS === 'ios') {
        // Abrir configurações de som do iOS
        await Linking.openURL('app-settings:');
      } else {
        // Fallback: abrir configurações gerais
        await Linking.openSettings();
      }
    } catch (error: any) {
      console.error('Erro ao abrir configurações de som:', error);
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(t('messages.soundDev'));
      setShowInfoModal(true);
    }
  };

  const handleLanguageSelect = async (langCode: 'pt-BR' | 'en-US' | 'es-ES') => {
    await setLanguage(langCode);
    setShowLanguageModal(false);
  };

  const handleInfoAlert = (titleKey: string, messageKey: string) => {
    setInfoModalTitle(t(titleKey as any));
    setInfoModalMessage(t(messageKey as any));
    setShowInfoModal(true);
  };

  // Estados para modais de edição
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleEditProfile = () => {
    // Preencher campos com dados atuais
    setEditName(user?.name || '');
    setEditEmail(user?.email || '');
    setShowEditProfileModal(true);
  };

  const handleSaveProfile = async () => {
    if (!user?.id) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('Usuário não encontrado');
      setShowInfoModal(true);
      return;
    }

    if (!editName || !editEmail) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('Preencha todos os campos');
      setShowInfoModal(true);
      return;
    }

    setIsSaving(true);
    try {
      await api.updateUsuario(user.id, {
        name: editName,
        email: editEmail,
      });

      setShowEditProfileModal(false);
      setInfoModalTitle(t('common.success'));
      setInfoModalMessage('Perfil atualizado com sucesso!');
      setShowInfoModal(true);

      // Atualizar contexto (recarregar usuário)
      const updatedUser = await api.getCurrentUser();
      // Aqui você pode atualizar o contexto se necessário
    } catch (error: any) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(error.message || 'Erro ao atualizar perfil');
      setShowInfoModal(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowChangePasswordModal(true);
  };

  const handleSavePassword = async () => {
    if (!user?.id) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('Usuário não encontrado');
      setShowInfoModal(true);
      return;
    }

    if (!currentPassword || !newPassword || !confirmPassword) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('Preencha todos os campos');
      setShowInfoModal(true);
      return;
    }

    if (newPassword !== confirmPassword) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('As senhas não coincidem');
      setShowInfoModal(true);
      return;
    }

    if (newPassword.length < 6) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage('A senha deve ter pelo menos 6 caracteres');
      setShowInfoModal(true);
      return;
    }

    setIsSaving(true);
    try {
      await api.changePassword(user.id, currentPassword, newPassword);

      setShowChangePasswordModal(false);
      setInfoModalTitle(t('common.success'));
      setInfoModalMessage('Senha alterada com sucesso!');
      setShowInfoModal(true);

      // Limpar campos
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(error.message || 'Erro ao alterar senha');
      setShowInfoModal(true);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrivacySettings = () => {
    setShowPrivacySettingsModal(true);
  };

  const handleDataSharingToggle = async (value: boolean) => {
    setDataSharing(value);
    await savePrivacySetting('dataSharing', value);
  };

  const handleAnalyticsToggle = async (value: boolean) => {
    setAnalytics(value);
    await savePrivacySetting('analytics', value);
  };

  const handleAdvertisingToggle = async (value: boolean) => {
    setAdvertising(value);
    await savePrivacySetting('advertising', value);
  };

  const handleLocationTrackingToggle = async (value: boolean) => {
    setLocationTracking(value);
    await savePrivacySetting('location', value);
  };

  const handleCookiesToggle = async (value: boolean) => {
    setCookies(value);
    await savePrivacySetting('cookies', value);
  };

  const handleExportData = () => {
    setShowExportConfirmModal(true);
  };

  const confirmExportData = async () => {
    setShowExportConfirmModal(false);
    try {
      setIsExporting(true);

      console.log('📤 Iniciando exportação de dados do usuário...');

      // Buscar todos os dados do usuário (passando dados do contexto como fallback)
      const userData = await api.exportUserData(user || undefined);

      console.log('✅ Dados do usuário obtidos:', {
        userId: userData.user?.id,
        userName: userData.user?.name,
        ordersCount: userData.orders?.length || 0
      });

      // Formatar dados como texto
      const formattedData = formatUserDataAsText(userData);
      console.log('✅ Dados formatados, tamanho:', formattedData.length, 'caracteres');

      // Verificar se FileSystem está disponível
      if (!FileSystem || !FileSystem.documentDirectory) {
        console.error('❌ FileSystem não disponível');
        throw new Error('Sistema de arquivos não disponível neste dispositivo');
      }

      // Salvar arquivo usando expo-file-system
      const fileName = `dover_user_data_${user?.id || 'unknown'}_${Date.now()}.txt`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      console.log('💾 Salvando arquivo:', fileUri);

      // Usar writeAsStringAsync com tratamento de erro
      // No SDK 54 com legacy API, não passamos opções de encoding
      try {
        await FileSystem.writeAsStringAsync(fileUri, formattedData);
        console.log('✅ Arquivo salvo com sucesso');
      } catch (writeError: any) {
        console.error('❌ Erro ao escrever arquivo:', writeError);
        throw new Error(`Erro ao salvar arquivo: ${writeError.message || 'Erro desconhecido'}`);
      }

      setIsExporting(false);

      // Compartilhar arquivo
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'text/plain',
          dialogTitle: t('exportData.shareTitle'),
        });
        
        setInfoModalTitle(t('common.success'));
        setInfoModalMessage(t('exportData.success'));
        setShowInfoModal(true);
      } else {
        setInfoModalTitle(t('common.success'));
        setInfoModalMessage(t('exportData.successSaved'));
        setShowInfoModal(true);
      }
    } catch (error: any) {
      setIsExporting(false);
      console.error('Erro ao exportar dados:', error);
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(t('exportData.error') + ': ' + (error.message || 'Erro desconhecido'));
      setShowInfoModal(true);
    }
  };

  const formatUserDataAsText = (data: any): string => {
    let text = '='.repeat(60) + '\n';
    text += 'DOVER - EXPORTAÇÃO DE DADOS DO USUÁRIO\n';
    text += '='.repeat(60) + '\n\n';
    text += `Data de Exportação: ${new Date(data.exportDate).toLocaleString('pt-BR')}\n\n`;
    
    text += '--- DADOS DO USUÁRIO ---\n';
    text += `ID: ${data.user.id}\n`;
    text += `Nome: ${data.user.name || 'N/A'}\n`;
    text += `Email: ${data.user.email || 'N/A'}\n`;
    text += `Username: ${data.user.username || 'N/A'}\n`;
    text += `Função: ${data.user.role || 'N/A'}\n`;
    text += `Data de Criação: ${data.user.createdAt ? new Date(data.user.createdAt).toLocaleString('pt-BR') : 'N/A'}\n\n`;
    
    text += '--- PEDIDOS ---\n';
    if (data.orders && data.orders.length > 0) {
      data.orders.forEach((order: any, index: number) => {
        text += `\nPedido ${index + 1}:\n`;
        text += `  ID: ${order.id}\n`;
        text += `  Número do Pedido: ${order.numeroPedido || 'N/A'}\n`;
        const total = order.totalAmount || order.total_amount || 0;
        text += `  Total: R$ ${typeof total === 'number' ? total.toFixed(2) : '0.00'}\n`;
        text += `  Status: ${order.status || 'N/A'}\n`;
        const orderDate = order.createdAt || order.created_at;
        text += `  Data: ${orderDate ? new Date(orderDate).toLocaleString('pt-BR') : 'N/A'}\n`;
        if (order.products && order.products.length > 0) {
          text += `  Produtos:\n`;
          order.products.forEach((product: any, productIndex: number) => {
            const productName = product.produto || product.name || 'Produto';
            const quantity = product.quantidade || product.quantity || 0;
            const price = product.preco || product.price || 0;
            text += `    ${productIndex + 1}. ${productName} - Qtd: ${quantity} - R$ ${typeof price === 'number' ? price.toFixed(2) : '0.00'}\n`;
          });
        }
      });
    } else {
      text += 'Nenhum pedido encontrado.\n';
    }
    
    text += '\n' + '='.repeat(60) + '\n';
    text += 'Fim do arquivo\n';
    text += '='.repeat(60) + '\n';
    
    return text;
  };

  const handleDeleteAccount = () => {
    if (!user?.id) {
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(t('deleteAccount.noUser'));
      setShowInfoModal(true);
      return;
    }

    setShowDeleteConfirmModal(true);
  };

  const confirmDeleteAccount = async () => {
    if (!user?.id) return;
    
    setShowDeleteConfirmModal(false);
    try {
      setIsDeleting(true);

      // Deletar conta
      const success = await api.deleteCurrentUserAccount(user.id);

      if (success) {
        setIsDeleting(false);
        
        // Fazer logout
        await signOut();
        
        // Não mostrar modal após logout, pois o usuário será redirecionado
      } else {
        throw new Error('Falha ao deletar conta');
      }
    } catch (error: any) {
      setIsDeleting(false);
      console.error('Erro ao excluir conta:', error);
      setInfoModalTitle(t('common.error'));
      setInfoModalMessage(t('deleteAccount.error') + ': ' + (error.message || 'Erro desconhecido'));
      setShowInfoModal(true);
    }
  };

  const handleBiometricToggle = async (value: boolean) => {
    if (!biometricAvailable) {
      Alert.alert(
        t('common.error'),
        t('messages.biometricNotAvailable'),
        [{ text: t('common.ok') }]
      );
      return;
    }

    if (value) {
      // Ativar biometria - solicitar autenticação
      try {
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: t('messages.biometricAuthPrompt'),
          cancelLabel: t('common.cancel'),
          fallbackLabel: t('messages.usePassword'),
        });

        if (result.success) {
          setBiometricEnabled(true);
          await AsyncStorage.setItem('@Dover:biometricEnabled', 'true');
          setInfoModalTitle(t('preferences.biometric'));
          setInfoModalMessage(t('messages.biometricEnabled'));
          setShowInfoModal(true);
        } else {
          // Usuário cancelou ou falhou
          if (result.error === 'user_cancel') {
            // Não fazer nada, apenas não ativar
          } else {
            Alert.alert(
              t('common.error'),
              t('messages.biometricAuthFailed'),
              [{ text: t('common.ok') }]
            );
          }
        }
      } catch (error: any) {
        console.error('Erro na autenticação biométrica:', error);
        Alert.alert(
          t('common.error'),
          t('messages.biometricError'),
          [{ text: t('common.ok') }]
        );
      }
    } else {
      // Desativar biometria
      setBiometricEnabled(false);
      await AsyncStorage.setItem('@Dover:biometricEnabled', 'false');
      setInfoModalTitle(t('preferences.biometric'));
      setInfoModalMessage(t('messages.biometricDisabled'));
      setShowInfoModal(true);
    }
  };

  const handleAutoSessionToggle = async (value: boolean) => {
    setAutoSession(value);
    await AsyncStorage.setItem('@Dover:autoSession', value.toString());
    setInfoModalTitle(t('preferences.autoSession'));
    setInfoModalMessage(value ? t('messages.autoSessionEnabled') : t('messages.autoSessionDisabled'));
    setShowInfoModal(true);
  };

  const renderPreferenceItem = (
    title: string,
    subtitle: string,
    icon: string | React.ReactNode,
    onPress?: () => void,
    rightComponent?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={[styles.preferenceItem, isLight && styles.preferenceItemLight]}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.preferenceLeft}>
        <View style={[styles.preferenceIcon, isLight && styles.preferenceIconLight]}>
          {typeof icon === 'string' ? (
            <Text style={styles.preferenceIconText}>{icon}</Text>
          ) : (
            icon
          )}
        </View>
        <View style={styles.preferenceText}>
          <Text style={[styles.preferenceTitle, isLight && styles.preferenceTitleLight]}>
            {title}
          </Text>
          <Text style={[styles.preferenceSubtitle, isLight && styles.preferenceSubtitleLight]}>
            {subtitle}
          </Text>
        </View>
      </View>
      {rightComponent || (
        <Text style={[styles.preferenceArrow, isLight && styles.preferenceArrowLight]}>
          ›
        </Text>
      )}
    </TouchableOpacity>
  );


  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <StatusBar 
        barStyle={isLight ? "dark-content" : "light-content"} 
        backgroundColor={colors.gradientStart} 
      />
      
      {/* Header Fixo */}
      <View style={[
        styles.fixedHeader, 
        { backgroundColor: colors.gradientStart },
        isLight && styles.fixedHeaderLight
      ]}>
        <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
          {t('preferences.title')}
        </Text>
        <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
          {t('preferences.subtitle')}
        </Text>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={false}
      >

        {/* Seção de Aparência */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('preferences.appearance')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.theme'),
              isLight ? t('preferences.theme.light') : t('preferences.theme.dark'),
              '🌓',
              handleThemeToggle,
              <Switch
                value={!isLight}
                onValueChange={handleThemeToggle}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={!isLight ? '#f5dd4b' : '#f4f3f4'}
              />
            )}
          </View>
        </View>

        {/* Seção de Notificações */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('preferences.notifications')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.pushNotifications'),
              notifications ? t('preferences.notifications.enabled') : t('preferences.notifications.disabled'),
              '📱',
              undefined,
              <Switch
                value={notifications}
                onValueChange={handleNotificationToggle}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={notifications ? '#f5dd4b' : '#f4f3f4'}
              />
            )}
            
            {renderPreferenceItem(
              t('preferences.emailNotifications'),
              t('messages.emailDev'),
              '📧',
              () => handleInfoAlert('preferences.emailNotifications', 'messages.emailDev')
            )}
            
            {renderPreferenceItem(
              t('preferences.soundNotifications'),
              t('messages.soundDev'),
              '🔊',
              handleSoundNotifications
            )}
          </View>
        </View>

        {/* Seção de Idioma */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            🌍 {t('preferences.language')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.language'),
              getLanguageName(language),
              '🌐',
              handleLanguageChange
            )}
            
            {renderPreferenceItem(
              t('preferences.dateFormat'),
              selectedDateFormat,
              '📅',
              () => setShowDateFormatModal(true)
            )}
            
            {renderPreferenceItem(
              t('preferences.timeFormat'),
              TIME_FORMATS.find(f => f.value === selectedTimeFormat)?.label || selectedTimeFormat,
              '🕐',
              () => setShowTimeFormatModal(true)
            )}
          </View>
        </View>

        {/* Seção de Privacidade */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('preferences.privacy')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.biometric'),
              biometricEnabled 
                ? (biometricAvailable ? t('messages.biometricEnabled') : t('messages.biometricNotAvailable'))
                : t('messages.biometricDisabled'),
              <Ionicons 
                name="finger-print-outline" 
                size={22} 
                color={isLight ? '#5A84AD' : '#fff'} 
              />,
              undefined,
              <Switch
                value={biometricEnabled}
                onValueChange={handleBiometricToggle}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={biometricEnabled ? '#f5dd4b' : '#f4f3f4'}
                disabled={!biometricAvailable}
              />
            )}
            
            {renderPreferenceItem(
              t('preferences.autoSession'),
              autoSession ? t('messages.autoSessionEnabled') : t('messages.autoSessionDisabled'),
              '🔑',
              undefined,
              <Switch
                value={autoSession}
                onValueChange={handleAutoSessionToggle}
                trackColor={{ false: '#767577', true: '#81b0ff' }}
                thumbColor={autoSession ? '#f5dd4b' : '#f4f3f4'}
              />
            )}
            
            {renderPreferenceItem(
              t('preferences.usageData'),
              networkStats ? `${networkMonitor.formatBytes(networkStats.todayData)} hoje` : t('usageData.loading'),
              '📊',
              handleUsageDataPress
            )}
          </View>
        </View>

        {/* Seção de Conta */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('preferences.account')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.editProfile'),
              'Editar nome e e-mail do perfil',
              '✏️',
              handleEditProfile
            )}

            {renderPreferenceItem(
              t('preferences.changePassword'),
              'Alterar sua senha de acesso',
              '🔒',
              handleChangePassword
            )}
            
            {renderPreferenceItem(
              t('preferences.privacySettings'),
              t('messages.privacySettingsDev'),
              '🛡️',
              handlePrivacySettings
            )}
            
            {renderPreferenceItem(
              t('preferences.exportData'),
              isExporting ? t('exportData.loading') : t('exportData.description'),
              '📤',
              isExporting ? undefined : handleExportData
            )}
            
            {renderPreferenceItem(
              t('preferences.deleteAccount'),
              isDeleting ? t('deleteAccount.deleting') : t('deleteAccount.description'),
              '🗑️',
              isDeleting ? undefined : handleDeleteAccount
            )}
          </View>
        </View>

        {/* Seção de Sobre */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('preferences.about')}
          </Text>
          
          <View style={[styles.sectionContainer, isLight && styles.sectionContainerLight]}>
            {renderPreferenceItem(
              t('preferences.version'),
              '1.0.0',
              '📱',
              () => handleInfoAlert('preferences.version', 'preferences.version')
            )}
            
            {renderPreferenceItem(
              t('preferences.privacyPolicy'),
              'Ver política completa de privacidade (LGPD)',
              '📄',
              () => {
                // @ts-ignore
                if (global.navigateToPrivacy) {
                  // @ts-ignore
                  global.navigateToPrivacy();
                } else {
                  setShowPrivacyPolicyModal(true);
                }
              }
            )}
            
            {renderPreferenceItem(
              t('preferences.terms'),
              'Ver termos completos de uso do aplicativo',
              '📋',
              () => {
                // @ts-ignore
                if (global.navigateToTerms) {
                  // @ts-ignore
                  global.navigateToTerms();
                } else {
                  setShowTermsModal(true);
                }
              }
            )}
          </View>
        </View>
      </ScrollView>

      {/* Modal de Seleção de Idioma */}
      <Modal
        visible={showLanguageModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowLanguageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.language')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowLanguageModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <View style={styles.languageOptions}>
                <TouchableOpacity
                  style={[
                    styles.languageButton,
                    isLight && styles.languageButtonLight,
                    language === 'pt-BR' && styles.languageButtonActive
                  ]}
                  onPress={() => handleLanguageSelect('pt-BR')}
                >
                  <Text style={[
                    styles.languageButtonText,
                    isLight && styles.languageButtonTextLight,
                    language === 'pt-BR' && styles.languageButtonTextActive
                  ]}>
                    PORTUGUÊS
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.languageButton,
                    isLight && styles.languageButtonLight,
                    language === 'en-US' && styles.languageButtonActive
                  ]}
                  onPress={() => handleLanguageSelect('en-US')}
                >
                  <Text style={[
                    styles.languageButtonText,
                    isLight && styles.languageButtonTextLight,
                    language === 'en-US' && styles.languageButtonTextActive
                  ]}>
                    ENGLISH
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[
                    styles.languageButton,
                    isLight && styles.languageButtonLight,
                    language === 'es-ES' && styles.languageButtonActive
                  ]}
                  onPress={() => handleLanguageSelect('es-ES')}
                >
                  <Text style={[
                    styles.languageButtonText,
                    isLight && styles.languageButtonTextLight,
                    language === 'es-ES' && styles.languageButtonTextActive
                  ]}>
                    ESPAÑOL
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowLanguageModal(false)}
              >
                <Text style={styles.cancelButtonText}>{t('common.cancel')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Informação */}
      <Modal
        visible={showInfoModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowInfoModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {infoModalTitle}
              </Text>
              <TouchableOpacity
                onPress={() => setShowInfoModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight]}>
                {infoModalMessage}
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowInfoModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.ok')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmação de Exportação */}
      <Modal
        visible={showExportConfirmModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowExportConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('exportData.title')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowExportConfirmModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight]}>
                {t('exportData.confirm')}
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowExportConfirmModal(false)}
              >
                <Text style={styles.cancelButtonText}>{t('common.cancel').toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={confirmExportData}
              >
                <Text style={styles.okButtonText}>{t('common.export').toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmação de Exclusão */}
      <Modal
        visible={showDeleteConfirmModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowDeleteConfirmModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('deleteAccount.title')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowDeleteConfirmModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { color: '#FF6B6B' }]}>
                {t('deleteAccount.confirm')}
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, isLight && styles.cancelButtonLight]}
                onPress={() => setShowDeleteConfirmModal(false)}
              >
                <Text style={[styles.cancelButtonText, isLight && styles.cancelButtonTextLight]}>{t('common.cancel').toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton, isLight && styles.deleteButtonLight]}
                onPress={confirmDeleteAccount}
                activeOpacity={0.8}
              >
                <Text style={[styles.deleteButtonText, isLight && styles.deleteButtonTextLight]}>
                  {t('deleteAccount.confirmButton').toUpperCase()}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Formato de Data */}
      <Modal
        visible={showDateFormatModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDateFormatModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                Formato de Data
              </Text>
              <TouchableOpacity
                onPress={() => setShowDateFormatModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {DATE_FORMATS.map((format) => {
                const isSelected = selectedDateFormat === format.value;
                const exampleDate = formatDate(new Date(), format.value);
                
                return (
                  <TouchableOpacity
                    key={format.value}
                    style={[
                      styles.formatOption,
                      isLight && styles.formatOptionLight,
                      isSelected && styles.formatOptionSelected,
                      isSelected && isLight && styles.formatOptionSelectedLight,
                    ]}
                    onPress={() => handleDateFormatSelect(format.value)}
                  >
                    <View style={styles.formatOptionContent}>
                      <Text style={[styles.formatOptionLabel, isLight && styles.formatOptionLabelLight]}>
                        {format.label}
                      </Text>
                      <Text style={[styles.formatOptionExample, isLight && styles.formatOptionExampleLight]}>
                        Exemplo: {exampleDate}
                      </Text>
                    </View>
                    {isSelected && (
                      <Text style={styles.formatCheckmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de Formato de Hora */}
      <Modal
        visible={showTimeFormatModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTimeFormatModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                Formato de Hora
              </Text>
              <TouchableOpacity
                onPress={() => setShowTimeFormatModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {TIME_FORMATS.map((format) => {
                const isSelected = selectedTimeFormat === format.value;
                const exampleTime = formatTime(new Date(), format.value);
                
                return (
                  <TouchableOpacity
                    key={format.value}
                    style={[
                      styles.formatOption,
                      isLight && styles.formatOptionLight,
                      isSelected && styles.formatOptionSelected,
                      isSelected && isLight && styles.formatOptionSelectedLight,
                    ]}
                    onPress={() => handleTimeFormatSelect(format.value)}
                  >
                    <View style={styles.formatOptionContent}>
                      <Text style={[styles.formatOptionLabel, isLight && styles.formatOptionLabelLight]}>
                        {format.label}
                      </Text>
                      <Text style={[styles.formatOptionExample, isLight && styles.formatOptionExampleLight]}>
                        Exemplo: {exampleTime}
                      </Text>
                    </View>
                    {isSelected && (
                      <Text style={styles.formatCheckmark}>✓</Text>
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de Configurações de Privacidade */}
      <Modal
        visible={showPrivacySettingsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowPrivacySettingsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxHeight: '85%', maxWidth: '95%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.privacySettings')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowPrivacySettingsModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator={true}
            >
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { marginBottom: 20 }]}>
                {t('messages.privacySettingsDescription')}
              </Text>

              {renderPreferenceItem(
                t('privacy.dataSharing'),
                t('privacy.dataSharingDescription'),
                '📤',
                undefined,
                <Switch
                  value={dataSharing}
                  onValueChange={handleDataSharingToggle}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={dataSharing ? '#f5dd4b' : '#f4f3f4'}
                />
              )}

              {renderPreferenceItem(
                t('privacy.analytics'),
                t('privacy.analyticsDescription'),
                '📊',
                undefined,
                <Switch
                  value={analytics}
                  onValueChange={handleAnalyticsToggle}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={analytics ? '#f5dd4b' : '#f4f3f4'}
                />
              )}

              {renderPreferenceItem(
                t('privacy.advertising'),
                t('privacy.advertisingDescription'),
                '📢',
                undefined,
                <Switch
                  value={advertising}
                  onValueChange={handleAdvertisingToggle}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={advertising ? '#f5dd4b' : '#f4f3f4'}
                />
              )}

              {renderPreferenceItem(
                t('privacy.locationTracking'),
                t('privacy.locationTrackingDescription'),
                '📍',
                undefined,
                <Switch
                  value={locationTracking}
                  onValueChange={handleLocationTrackingToggle}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={locationTracking ? '#f5dd4b' : '#f4f3f4'}
                />
              )}

              {renderPreferenceItem(
                t('privacy.cookies'),
                t('privacy.cookiesDescription'),
                '🍪',
                undefined,
                <Switch
                  value={cookies}
                  onValueChange={handleCookiesToggle}
                  trackColor={{ false: '#767577', true: '#81b0ff' }}
                  thumbColor={cookies ? '#f5dd4b' : '#f4f3f4'}
                />
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowPrivacySettingsModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.close').toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Política de Privacidade */}
      <Modal
        visible={showPrivacyPolicyModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowPrivacyPolicyModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.privacyPolicy')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowPrivacyPolicyModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { textAlign: 'center', fontSize: 18, fontWeight: 'bold' }]}>
                JURIQUES BREVE
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowPrivacyPolicyModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.close').toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Termos de Uso */}
      <Modal
        visible={showTermsModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowTermsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.terms')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowTermsModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { textAlign: 'center', fontSize: 18, fontWeight: 'bold' }]}>
                JURIQUES BREVE
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowTermsModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.close').toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Dados de Uso */}
      <Modal
        visible={showUsageDataModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowUsageDataModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxHeight: '85%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('usageData.title')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowUsageDataModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator={true}
            >
              {networkStats ? (
                <>
                  {/* Estatísticas de Hoje */}
                  <View style={[styles.statsCard, isLight && styles.statsCardLight]}>
                    <Text style={[styles.statsCardTitle, isLight && styles.statsCardTitleLight]}>
                      {t('usageData.today')}
                    </Text>
                    <View style={styles.statsRow}>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.requests')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkStats.todayRequests}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.upload')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkMonitor.formatBytes(networkStats.todayUpload)}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.download')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkMonitor.formatBytes(networkStats.todayDownload)}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.total')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight, { color: '#4A90E2' }]}>
                          {networkMonitor.formatBytes(networkStats.todayData)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Estatísticas Totais */}
                  <View style={[styles.statsCard, isLight && styles.statsCardLight]}>
                    <Text style={[styles.statsCardTitle, isLight && styles.statsCardTitleLight]}>
                      {t('usageData.allTime')}
                    </Text>
                    <View style={styles.statsRow}>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.requests')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkStats.totalRequests}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.upload')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkMonitor.formatBytes(networkStats.totalUpload)}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.download')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight]}>
                          {networkMonitor.formatBytes(networkStats.totalDownload)}
                        </Text>
                      </View>
                      <View style={styles.statItem}>
                        <Text style={[styles.statLabel, isLight && styles.statLabelLight]}>
                          {t('usageData.total')}
                        </Text>
                        <Text style={[styles.statValue, isLight && styles.statValueLight, { color: '#4A90E2' }]}>
                          {networkMonitor.formatBytes(networkStats.totalData)}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Lista de Requisições Recentes */}
                  {networkStats.requests.length > 0 && (
                    <View style={[styles.statsCard, isLight && styles.statsCardLight]}>
                      <Text style={[styles.statsCardTitle, isLight && styles.statsCardTitleLight]}>
                        {t('usageData.recentRequests')} ({networkStats.requests.length})
                      </Text>
                      {networkStats.requests.slice(0, 20).map((request) => (
                        <View key={request.id} style={[styles.requestRow, isLight && styles.requestRowLight]}>
                          <View style={styles.requestInfo}>
                            <Text style={[styles.requestMethod, isLight && styles.requestMethodLight]}>
                              {request.method}
                            </Text>
                            <Text 
                              style={[styles.requestUrl, isLight && styles.requestUrlLight]}
                              numberOfLines={1}
                              ellipsizeMode="middle"
                            >
                              {request.url}
                            </Text>
                            <Text style={[styles.requestMeta, isLight && styles.requestMetaLight]}>
                              {new Date(request.timestamp).toLocaleTimeString('pt-BR')} • {request.statusCode || 'N/A'}
                            </Text>
                          </View>
                          <View style={styles.requestSizes}>
                            <Text style={[styles.requestSize, isLight && styles.requestSizeLight]}>
                              ↑ {networkMonitor.formatBytes(request.requestSize)}
                            </Text>
                            <Text style={[styles.requestSize, isLight && styles.requestSizeLight]}>
                              ↓ {networkMonitor.formatBytes(request.responseSize)}
                            </Text>
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <View style={styles.loadingContainer}>
                  <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
                    {t('usageData.loading')}
                  </Text>
                </View>
              )}
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.clearButton]}
                onPress={handleClearUsageData}
              >
                <Text style={styles.clearButtonText}>{t('usageData.clear')}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowUsageDataModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.close')}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Editar Perfil */}
      <Modal
        visible={showEditProfileModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditProfileModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.editProfile')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowEditProfileModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { marginBottom: 20 }]}>
                Atualize suas informações de perfil
              </Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Nome</Text>
                <TextInput
                  style={[styles.textInput, isLight && styles.textInputLight]}
                  value={editName}
                  onChangeText={setEditName}
                  placeholder="Seu nome completo"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>E-mail</Text>
                <TextInput
                  style={[styles.textInput, isLight && styles.textInputLight]}
                  value={editEmail}
                  onChangeText={setEditEmail}
                  placeholder="seu@email.com"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditProfileModal(false)}
                disabled={isSaving}
              >
                <Text style={styles.cancelButtonText}>{t('common.cancel').toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={handleSaveProfile}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.okButtonText}>{t('common.save').toUpperCase()}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Alterar Senha */}
      <Modal
        visible={showChangePasswordModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowChangePasswordModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('preferences.changePassword')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowChangePasswordModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { marginBottom: 20 }]}>
                Digite sua senha atual e a nova senha
              </Text>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Senha Atual</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.textInput, styles.passwordInput, isLight && styles.textInputLight]}
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    placeholder="Digite sua senha atual"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    secureTextEntry={!showCurrentPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                  >
                    <Ionicons
                      name={showCurrentPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={isLight ? '#666' : '#999'}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Nova Senha</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.textInput, styles.passwordInput, isLight && styles.textInputLight]}
                    value={newPassword}
                    onChangeText={setNewPassword}
                    placeholder="Mínimo 6 caracteres"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    secureTextEntry={!showNewPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowNewPassword(!showNewPassword)}
                  >
                    <Ionicons
                      name={showNewPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={isLight ? '#666' : '#999'}
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Confirmar Nova Senha</Text>
                <View style={styles.passwordContainer}>
                  <TextInput
                    style={[styles.textInput, styles.passwordInput, isLight && styles.textInputLight]}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Digite novamente"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    secureTextEntry={!showConfirmPassword}
                    autoCapitalize="none"
                  />
                  <TouchableOpacity
                    style={styles.eyeIcon}
                    onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    <Ionicons
                      name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
                      size={20}
                      color={isLight ? '#666' : '#999'}
                    />
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowChangePasswordModal(false)}
                disabled={isSaving}
              >
                <Text style={styles.cancelButtonText}>{t('common.cancel').toUpperCase()}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={handleSavePassword}
                disabled={isSaving}
              >
                {isSaving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.okButtonText}>{t('common.save').toUpperCase()}</Text>
                )}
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
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    padding: 20,
    paddingTop: Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 40) + 100 // StatusBar + altura do header fixo
      : 140, // iOS: 60 (status bar) + 80 (header)
    paddingBottom: 40,
    flexGrow: 1, // Expande o conteúdo até o final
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
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  fixedHeaderLight: {
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  headerTitleLight: {
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  headerSubtitleLight: {
    color: '#666',
  },

  // Seções
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  sectionTitleLight: {
    color: '#333',
  },
  sectionContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    overflow: 'hidden',
  },
  sectionContainerLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },

  // Itens de Preferência
  preferenceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  preferenceItemLight: {
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  preferenceLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  preferenceIcon: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  preferenceIconLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.1)',
  },
  preferenceIconText: {
    fontSize: 18,
    color: '#fff',
  },
  preferenceText: {
    flex: 1,
  },
  preferenceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 2,
  },
  preferenceTitleLight: {
    color: '#333',
  },
  preferenceSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  preferenceSubtitleLight: {
    color: '#666',
  },
  preferenceArrow: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  preferenceArrowLight: {
    color: '#999',
  },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'rgba(15, 23, 42, 0.98)',
    borderRadius: 20,
    width: width * 0.9,
    maxWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
  },
  modalContentLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  modalTitleLight: {
    color: '#5A84AD',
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
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButtonTextLight: {
    color: '#5A84AD',
  },
  modalBody: {
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  modalDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 24,
    textAlign: 'center',
  },
  modalDescriptionLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  languageOptions: {
    gap: 12,
  },
  languageButton: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  languageButtonLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  languageButtonActive: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  languageButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textTransform: 'uppercase',
  },
  languageButtonTextLight: {
    color: '#5A84AD',
  },
  languageButtonTextActive: {
    color: '#fff',
  },
  modalActions: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingBottom: 20,
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  okButton: {
    backgroundColor: '#4A90E2',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
    borderWidth: 1,
    borderColor: '#FF3B30',
    shadowColor: '#FF3B30',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  deleteButtonLight: {
    backgroundColor: '#FF3B30',
    borderColor: '#FF3B30',
    shadowOpacity: 0.2,
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  okButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  deleteButtonTextLight: {
    color: '#fff',
  },
  // Estilos para modal de dados de uso
  modalBodyContent: {
    paddingBottom: 20,
  },
  statsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  statsCardLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
  },
  statsCardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  statsCardTitleLight: {
    color: '#5A84AD',
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statItem: {
    flex: 1,
    minWidth: '45%',
    padding: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
  },
  statLabelLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  statValueLight: {
    color: '#333',
  },
  requestRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  requestRowLight: {
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  requestInfo: {
    flex: 1,
    marginRight: 12,
  },
  requestMethod: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 4,
  },
  requestMethodLight: {
    color: '#5A84AD',
  },
  requestUrl: {
    fontSize: 13,
    color: '#fff',
    marginBottom: 4,
  },
  requestUrlLight: {
    color: '#333',
  },
  requestMeta: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  requestMetaLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  requestSizes: {
    alignItems: 'flex-end',
  },
  requestSize: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 2,
  },
  requestSizeLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  loadingContainer: {
    padding: 40,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  loadingTextLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  clearButton: {
    backgroundColor: '#dc3545',
    flex: 1,
  },
  clearButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Input Fields for Edit Modals
  passwordContainer: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 50,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: '50%',
    marginTop: -10,
    padding: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 8,
  },
  inputLabelLight: {
    color: '#333',
  },
  textInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  textInputLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#333',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  
  // Estilos para opções de formato
  formatOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    marginBottom: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  formatOptionLight: {
    backgroundColor: 'rgba(0, 0, 0, 0.05)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  formatOptionSelected: {
    backgroundColor: 'rgba(16, 185, 129, 0.2)',
    borderColor: '#10B981',
    borderWidth: 2,
  },
  formatOptionSelectedLight: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderColor: '#059669',
  },
  formatOptionContent: {
    flex: 1,
  },
  formatOptionLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  formatOptionLabelLight: {
    color: '#333',
  },
  formatOptionExample: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  formatOptionExampleLight: {
    color: '#666',
  },
  formatCheckmark: {
    fontSize: 20,
    color: '#10B981',
    fontWeight: 'bold',
    marginLeft: 12,
  },
});
