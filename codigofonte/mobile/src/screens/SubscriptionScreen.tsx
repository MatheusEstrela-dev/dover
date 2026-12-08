/**
 * Dover Mobile - Tela de Assinatura
 * Tela completa para gerenciamento de assinatura
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import {
  Alert,
  Clipboard,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  Share,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useTheme } from '../context/ThemeContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const PLAN_STORAGE_KEY = '@Dover:selectedPlan';

// Constantes para o carrossel de cartões
const CARD_WIDTH = SCREEN_WIDTH - 60;
const CARD_SPACING = 20;
const EFFECTIVE_CARD_WIDTH = CARD_WIDTH + CARD_SPACING;

export default function SubscriptionScreen() {
  const { isLight } = useTheme();
  const { t } = useLanguage();
  const { user } = useAuth();
  const [showCardModal, setShowCardModal] = useState(false);
  const [showBankSlipModal, setShowBankSlipModal] = useState(false);
  const [showValueModal, setShowValueModal] = useState(false);
  const [showEditCardModal, setShowEditCardModal] = useState(false);

  // Estados para edição de cartão
  const [cardNumber, setCardNumber] = useState('4321 5678 9012 3456');
  const [cardHolder, setCardHolder] = useState('DOVER SYSTEM');
  const [cardExpiry, setCardExpiry] = useState('02/30');
  const [cardCVV, setCardCVV] = useState('123');

  // Estado para plano selecionado
  const [selectedPlan, setSelectedPlan] = useState<'basica' | 'pro' | 'premium'>('pro');
  
  // Estado para carrossel de cartões
  const [currentCardIndex, setCurrentCardIndex] = useState(1); // Começa no meio (cartão 2)
  const carouselRef = useRef<FlatList>(null);
  const [isScrolling, setIsScrolling] = useState(false);

  // Estados para modais de confirmação
  const [showConfirmPlanModal, setShowConfirmPlanModal] = useState(false);
  const [showConfirmCancelModal, setShowConfirmCancelModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [pendingPlan, setPendingPlan] = useState<'basica' | 'pro' | 'premium' | null>(null);
  const [successMessage, setSuccessMessage] = useState('');

  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  // Carregar plano salvo ao montar o componente
  useEffect(() => {
    loadSavedPlan();
  }, []);

  // Centralizar cartão inicial após mount
  useEffect(() => {
    const timer = setTimeout(() => {
      carouselRef.current?.scrollToOffset({
        offset: EFFECTIVE_CARD_WIDTH * currentCardIndex,
        animated: false,
      });
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  // Função para centralizar o cartão após scroll
  const handleScrollEnd = (offsetX: number) => {
    if (isScrolling) return;

    // Calcular qual cartão está mais próximo do centro
    const index = Math.round(offsetX / EFFECTIVE_CARD_WIDTH);
    const clampedIndex = Math.max(0, Math.min(2, index));

    setCurrentCardIndex(clampedIndex);

    // Centralizar o cartão selecionado
    const targetOffset = clampedIndex * EFFECTIVE_CARD_WIDTH;

    // Apenas scrollar se houver diferença significativa
    if (Math.abs(offsetX - targetOffset) > 5) {
      setIsScrolling(true);
      carouselRef.current?.scrollToOffset({
        offset: targetOffset,
        animated: true,
      });

      // Resetar flag após animação
      setTimeout(() => {
        setIsScrolling(false);
      }, 350);
    }
  };

  const loadSavedPlan = async () => {
    try {
      const savedPlan = await AsyncStorage.getItem(PLAN_STORAGE_KEY);
      if (savedPlan && (savedPlan === 'basica' || savedPlan === 'pro' || savedPlan === 'premium')) {
        setSelectedPlan(savedPlan as 'basica' | 'pro' | 'premium');
      }
    } catch (error) {
      console.error('Erro ao carregar plano salvo:', error);
    }
  };

  const savePlan = async (plan: 'basica' | 'pro' | 'premium') => {
    try {
      await AsyncStorage.setItem(PLAN_STORAGE_KEY, plan);
      console.log('✅ Plano salvo:', plan);
    } catch (error) {
      console.error('❌ Erro ao salvar plano:', error);
    }
  };

  const handleBack = () => {
    if ((global as any).navigateToProfile) {
      (global as any).navigateToProfile();
    }
  };

  const handleCardPress = () => {
    setShowEditCardModal(true);
  };

  const handleSaveCard = () => {
    setShowEditCardModal(false);
    setSuccessMessage('Cartão de crédito atualizado com sucesso!');
    setShowSuccessModal(true);
  };

  const handleBankSlipPress = () => {
    setShowBankSlipModal(true);
  };

  const handleCopyBarcode = () => {
    const barcode = '23793381286000001234567890123456789012345670';
    Clipboard.setString(barcode);
    Alert.alert('Sucesso', 'Código de barras copiado para a área de transferência!');
  };

  const handleCopyLine = () => {
    const line = '23793.38128 60000.012345 67890.123456 7 89012345670';
    Clipboard.setString(line);
    Alert.alert('Sucesso', 'Linha digitável copiada para a área de transferência!');
  };

  const handleShareBoleto = async () => {
    try {
      const planPrices = {
        basica: 29.99,
        pro: 59.99,
        premium: 99.99,
      };
      const planNames = {
        basica: 'Básico',
        pro: 'Pro',
        premium: 'Premium',
      };
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + 7);
      
      const message = `Boleto - Plano ${planNames[selectedPlan]}\n` +
        `Valor: R$ ${planPrices[selectedPlan].toFixed(2)}\n` +
        `Vencimento: ${dueDate.toLocaleDateString('pt-BR')}\n` +
        `Linha digitável: 23793.38128 60000.012345 67890.123456 7 89012345670`;
      
      await Share.share({
        message: message,
        title: 'Boleto Dover ERP',
      });
    } catch (error: any) {
      Alert.alert('Erro', 'Não foi possível compartilhar o boleto');
    }
  };

  const handleValuePress = () => {
    setShowValueModal(true);
  };

  const handleChangePlan = (plan: 'basica' | 'pro' | 'premium') => {
    setPendingPlan(plan);
    setShowConfirmPlanModal(true);
  };

  const confirmChangePlan = async () => {
    if (pendingPlan) {
      setSelectedPlan(pendingPlan);
      await savePlan(pendingPlan);
      setShowConfirmPlanModal(false);
      setShowValueModal(false);
      setSuccessMessage('Plano alterado com sucesso!');
      setShowSuccessModal(true);
      setPendingPlan(null);
    }
  };

  const handleCancelPlan = () => {
    setShowConfirmCancelModal(true);
  };

  const confirmCancelPlan = () => {
    setShowConfirmCancelModal(false);
    setShowValueModal(false);
    setSuccessMessage('Sua assinatura foi cancelada. Você terá acesso até o fim do período pago.');
    setShowSuccessModal(true);
  };

  // Função para gerar dados do QR Code do boleto
  const generateBoletoQRData = () => {
    const planPrices = {
      basica: 29.99,
      pro: 59.99,
      premium: 99.99,
    };

    const planNames = {
      basica: 'Básico',
      pro: 'Pro',
      premium: 'Premium',
    };

    const dueDate = new Date();
    dueDate.setDate(dueDate.getDate() + 7); // Vencimento em 7 dias

    const boletoData = {
      plano: planNames[selectedPlan],
      valor: planPrices[selectedPlan].toFixed(2),
      vencimento: dueDate.toLocaleDateString('pt-BR'),
      beneficiario: 'Dover ERP',
      pagador: user?.name || 'Cliente Dover',
      codigoBarras: '23793381286000001234567890123456789012345670',
      linhaDigitavel: '23793.38128 60000.012345 67890.123456 7 89012345670',
    };

    return JSON.stringify(boletoData, null, 2);
  };

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <StatusBar
        barStyle={isLight ? 'dark-content' : 'light-content'}
        backgroundColor={gradientColors[0]}
      />

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        <View style={styles.headerContent}>
          <Text style={[styles.headerTitle, isLight && styles.headerTitleLight]}>
            💳 {t('subscription.title')}
          </Text>
          <Text style={[styles.headerSubtitle, isLight && styles.headerSubtitleLight]}>
            {t('subscription.manageSubscription')}
          </Text>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollViewContent}
        showsVerticalScrollIndicator={true}
      >
        {/* Card de Plano Atual */}
        <View style={[styles.subscriptionCard, isLight && styles.subscriptionCardLight]}>
          <Text style={[styles.subscriptionCardTitle, isLight && styles.subscriptionCardTitleLight]}>
            {t('subscription.currentPlan')}
          </Text>
          <Text style={[styles.subscriptionValue, isLight && styles.subscriptionValueLight]}>
            R$ {selectedPlan === 'basica' ? '29,99' : selectedPlan === 'pro' ? '59,99' : '99,99'}
          </Text>
          <Text style={[styles.subscriptionPeriod, isLight && styles.subscriptionPeriodLight]}>
            {t('subscription.monthly')}
          </Text>
          <View style={[styles.subscriptionStatus, isLight && styles.subscriptionStatusLight]}>
            <Text style={styles.subscriptionStatusText}>
              {t('subscription.active')}
            </Text>
          </View>
        </View>

        {/* Cartão de Crédito Visual - Carrossel Empilhado */}
        <View style={styles.creditCardSection}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            💳 Forma de Pagamento
          </Text>

          {/* Container do Carrossel */}
          <View style={styles.carouselContainer}>
            <FlatList
              data={[
                {
                  id: '1',
                  type: 'nubank',
                  name: 'Nubank Platinum',
                  number: '5755',
                  color: '#8B1FA9',
                  backgroundColor: '#8B1FA9',
                },
                {
                  id: '2',
                  type: 'credit',
                  name: cardHolder,
                  number: cardNumber.slice(-4),
                  expiry: cardExpiry,
                  color: '#4A90E2',
                  backgroundColor: '#667eea',
                },
                {
                  id: '3',
                  type: 'picpay',
                  name: 'PicPay',
                  number: '0028',
                  color: '#21C25E',
                  backgroundColor: '#000000',
                },
              ]}
              horizontal
              pagingEnabled={false}
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              snapToInterval={EFFECTIVE_CARD_WIDTH}
              snapToAlignment="center"
              decelerationRate="fast"
              contentContainerStyle={styles.carouselContentContainer}
              getItemLayout={(data, index) => {
                return {
                  length: EFFECTIVE_CARD_WIDTH,
                  offset: EFFECTIVE_CARD_WIDTH * index,
                  index,
                };
              }}
              ref={carouselRef}
              onScrollBeginDrag={() => setIsScrolling(true)}
              onScrollEndDrag={(event) => {
                handleScrollEnd(event.nativeEvent.contentOffset.x);
              }}
              onMomentumScrollEnd={(event) => {
                handleScrollEnd(event.nativeEvent.contentOffset.x);
              }}
              renderItem={({ item, index }) => {
                const isFocused = index === currentCardIndex;
                const offset = index - currentCardIndex;
                const absOffset = Math.abs(offset);

                // Todos os cartões com o mesmo tamanho e centralizados
                const scale = 1;
                // Sem deslocamento horizontal - todos centralizados
                const translateX = 0;
                // Sem deslocamento vertical - todos alinhados
                const translateY = 0;
                // zIndex: cartão central sempre na frente
                const zIndex = isFocused ? 100 : 50 - absOffset * 10;

                return (
                  <View
                    style={[
                      styles.carouselCardWrapper,
                      {
                        transform: [
                          { scale },
                          { translateX },
                          { translateY },
                        ],
                        zIndex,
                      },
                    ]}
                  >
                    {item.type === 'nubank' && (
                      <View style={[styles.cardNubank, { backgroundColor: item.backgroundColor }]}>
                        {/* Logo Nubank no topo esquerdo */}
                        <View style={styles.nubankLogoContainer}>
                          <Text style={styles.nubankLogoText}>nu</Text>
                        </View>

                        {/* Tipo do cartão no topo direito */}
                        <View style={styles.nubankTypeContainer}>
                          <Text style={styles.nubankTypeText}>platinum</Text>
                        </View>

                        {/* Número do cartão no canto inferior esquerdo */}
                        <View style={styles.cardNumberBottom}>
                          <Text style={styles.cardNumberBottomText}>
                            ••{item.number}
                          </Text>
                        </View>

                        {/* Logo Mastercard no canto inferior direito */}
                        <View style={styles.mastercardLogo}>
                          <View style={[styles.mastercardCircle, { backgroundColor: '#EB001B' }]} />
                          <View style={[styles.mastercardCircle, styles.mastercardCircleOverlap, { backgroundColor: '#F79E1B' }]} />
                        </View>
                      </View>
                    )}
                    
                    {item.type === 'credit' && (
                      <View style={[styles.creditCard, isLight && styles.creditCardLight]}>
                        {/* Chip */}
                        <View style={styles.cardChip}>
                          <View style={styles.chipGold} />
                        </View>

                        {/* Logo Visa no canto superior direito */}
                        <View style={styles.visaLogo}>
                          <Text style={styles.visaLogoText}>VISA</Text>
                        </View>

                        {/* Número do Cartão */}
                        <View style={styles.cardNumber}>
                          <Text style={styles.cardNumberText}>
                            ••••  ••••  ••••  {item.number}
                          </Text>
                        </View>

                        {/* Nome e Validade */}
                        <View style={styles.cardInfo}>
                          <View style={styles.cardHolderInfo}>
                            <Text style={styles.cardLabel}>Titular</Text>
                            <Text style={styles.cardHolderName}>{item.name}</Text>
                          </View>
                          <View style={styles.cardExpiryInfo}>
                            <Text style={styles.cardLabel}>Validade</Text>
                            <Text style={styles.cardExpiry}>{item.expiry}</Text>
                          </View>
                        </View>
                      </View>
                    )}
                    
                    {item.type === 'picpay' && (
                      <View style={[styles.cardPicPay, { backgroundColor: item.backgroundColor }]}>
                        {/* Logo PicPay */}
                        <View style={styles.picpayLogoContainer}>
                          <View style={styles.picpayLogo}>
                            <View style={[styles.picpaySquare, { backgroundColor: item.color }]} />
                            <Text style={[styles.picpayText, { color: item.color }]}>PicPay</Text>
                          </View>
                        </View>

                        {/* Número do cartão */}
                        <View style={styles.cardNumberBottom}>
                          <Text style={styles.cardNumberBottomText}>
                            ••{item.number}
                          </Text>
                        </View>

                        {/* Logo Mastercard */}
                        <View style={styles.mastercardLogo}>
                          <View style={[styles.mastercardCircle, { backgroundColor: '#EB001B' }]} />
                          <View style={[styles.mastercardCircle, styles.mastercardCircleOverlap, { backgroundColor: '#F79E1B' }]} />
                        </View>
                      </View>
                    )}
                  </View>
                );
              }}
            />
          </View>

          <TouchableOpacity
            style={[styles.updateCardButton, isLight && styles.updateCardButtonLight]}
            onPress={handleCardPress}
          >
            <Text style={styles.updateCardButtonText}>
              🔄 Atualizar Cartão
            </Text>
          </TouchableOpacity>
        </View>

        {/* Opções de Assinatura */}
        <View style={styles.optionsSection}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('subscription.options')}
          </Text>

          {/* Cartão */}
          <TouchableOpacity
            style={[styles.optionCard, isLight && styles.optionCardLight]}
            onPress={handleCardPress}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionIcon}>💳</Text>
              <View style={styles.optionTextContainer}>
                <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>
                  {t('subscription.creditCard')}
                </Text>
                <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                  {t('subscription.renewCardDescription')}
                </Text>
              </View>
            </View>
            <Text style={[styles.optionArrow, isLight && styles.optionArrowLight]}>›</Text>
          </TouchableOpacity>

          {/* Valor da Assinatura */}
          <TouchableOpacity
            style={[styles.optionCard, isLight && styles.optionCardLight]}
            onPress={handleValuePress}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionIcon}>💰</Text>
              <View style={styles.optionTextContainer}>
                <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>
                  {t('subscription.saasValue')}
                </Text>
                <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                  {t('subscription.viewValueDescription')}
                </Text>
              </View>
            </View>
            <Text style={[styles.optionArrow, isLight && styles.optionArrowLight]}>›</Text>
          </TouchableOpacity>

          {/* Boleto */}
          <TouchableOpacity
            style={[styles.optionCard, isLight && styles.optionCardLight]}
            onPress={handleBankSlipPress}
          >
            <View style={styles.optionLeft}>
              <Text style={styles.optionIcon}>🧾</Text>
              <View style={styles.optionTextContainer}>
                <Text style={[styles.optionTitle, isLight && styles.optionTitleLight]}>
                  {t('subscription.bankSlip')}
                </Text>
                <Text style={[styles.optionDescription, isLight && styles.optionDescriptionLight]}>
                  {t('subscription.bankSlipDescription')}
                </Text>
              </View>
            </View>
            <Text style={[styles.optionArrow, isLight && styles.optionArrowLight]}>›</Text>
          </TouchableOpacity>
        </View>

        {/* Informações Adicionais */}
        <View style={styles.infoSection}>
          <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
            {t('subscription.additionalInfo')}
          </Text>

          <View style={[styles.infoRow, isLight && styles.infoRowLight]}>
            <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
              {t('subscription.nextBilling')}:
            </Text>
            <Text style={[styles.infoValue, isLight && styles.infoValueLight]}>
              {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString('pt-BR')}
            </Text>
          </View>

          <View style={[styles.infoRow, isLight && styles.infoRowLight]}>
            <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
              {t('subscription.planType')}:
            </Text>
            <Text style={[styles.infoValue, isLight && styles.infoValueLight]}>
              {t('subscription.planBasic')}
            </Text>
          </View>
        </View>
      </ScrollView>

      {/* Modal de Cartão */}
      <Modal
        visible={showCardModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCardModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('subscription.creditCard')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowCardModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight]}>
                {t('subscription.renewCardDescription')}
              </Text>
              <Text style={[styles.modalText, isLight && styles.modalTextLight, { marginTop: 16 }]}>
                {t('subscription.cardFeatureComingSoon')}
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowCardModal(false)}
              >
                <Text style={styles.okButtonText}>{t('common.close').toUpperCase()}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Valor */}
      <Modal
        visible={showValueModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowValueModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {t('subscription.saasValue')}
              </Text>
              <TouchableOpacity
                onPress={() => setShowValueModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              {/* Plano Básico */}
              <View style={[
                styles.planCard,
                isLight && styles.planCardLight,
                selectedPlan === 'basica' && styles.planCardActive
              ]}>
                <View style={styles.planHeader}>
                  <View>
                    <Text style={[styles.planName, isLight && styles.planNameLight]}>
                      📦 Básico
                    </Text>
                    <Text style={[styles.planPrice, isLight && styles.planPriceLight]}>
                      R$ 29,99<Text style={styles.planPeriod}>/mês</Text>
                    </Text>
                  </View>
                  {selectedPlan === 'basica' && (
                    <View style={[styles.statusBadge, styles.statusBadgeActive]}>
                      <Text style={styles.statusBadgeText}>✓ ATIVO</Text>
                    </View>
                  )}
                </View>
                <View style={styles.planFeatures}>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Até 100 pedidos/mês
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • 1 usuário
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Suporte por email
                  </Text>
                </View>
                {selectedPlan !== 'basica' ? (
                  <TouchableOpacity
                    style={[styles.planButton, isLight && styles.planButtonLight]}
                    onPress={() => handleChangePlan('basica')}
                  >
                    <Text style={styles.planButtonText}>SELECIONAR</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.planButton, styles.cancelPlanButton]}
                    onPress={handleCancelPlan}
                  >
                    <Text style={styles.cancelPlanButtonText}>CANCELAR PLANO</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Plano Pro */}
              <View style={[
                styles.planCard,
                isLight && styles.planCardLight,
                selectedPlan === 'pro' && styles.planCardActive,
                styles.planCardRecommended
              ]}>
                <View style={styles.recommendedBadge}>
                  <Text style={styles.recommendedBadgeText}>⭐ RECOMENDADO</Text>
                </View>
                <View style={styles.planHeader}>
                  <View>
                    <Text style={[styles.planName, isLight && styles.planNameLight]}>
                      🚀 Pro
                    </Text>
                    <Text style={[styles.planPrice, isLight && styles.planPriceLight]}>
                      R$ 59,99<Text style={styles.planPeriod}>/mês</Text>
                    </Text>
                  </View>
                  {selectedPlan === 'pro' && (
                    <View style={[styles.statusBadge, styles.statusBadgeActive]}>
                      <Text style={styles.statusBadgeText}>✓ ATIVO</Text>
                    </View>
                  )}
                </View>
                <View style={styles.planFeatures}>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Pedidos ilimitados
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Até 5 usuários
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Suporte prioritário
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Relatórios avançados
                  </Text>
                </View>
                {selectedPlan !== 'pro' ? (
                  <TouchableOpacity
                    style={[styles.planButton, styles.planButtonPro, isLight && styles.planButtonLight]}
                    onPress={() => handleChangePlan('pro')}
                  >
                    <Text style={styles.planButtonText}>SELECIONAR</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.planButton, styles.cancelPlanButton]}
                    onPress={handleCancelPlan}
                  >
                    <Text style={styles.cancelPlanButtonText}>CANCELAR PLANO</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Plano Premium */}
              <View style={[
                styles.planCard,
                isLight && styles.planCardLight,
                selectedPlan === 'premium' && styles.planCardActive
              ]}>
                <View style={styles.planHeader}>
                  <View>
                    <Text style={[styles.planName, isLight && styles.planNameLight]}>
                      💎 Premium
                    </Text>
                    <Text style={[styles.planPrice, isLight && styles.planPriceLight]}>
                      R$ 99,99<Text style={styles.planPeriod}>/mês</Text>
                    </Text>
                  </View>
                  {selectedPlan === 'premium' && (
                    <View style={[styles.statusBadge, styles.statusBadgeActive]}>
                      <Text style={styles.statusBadgeText}>✓ ATIVO</Text>
                    </View>
                  )}
                </View>
                <View style={styles.planFeatures}>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Tudo do Pro +
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Usuários ilimitados
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Suporte 24/7
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • API personalizada
                  </Text>
                  <Text style={[styles.planFeature, isLight && styles.planFeatureLight]}>
                    • Gerente dedicado
                  </Text>
                </View>
                {selectedPlan !== 'premium' ? (
                  <TouchableOpacity
                    style={[styles.planButton, isLight && styles.planButtonLight]}
                    onPress={() => handleChangePlan('premium')}
                  >
                    <Text style={styles.planButtonText}>SELECIONAR</Text>
                  </TouchableOpacity>
                ) : (
                  <TouchableOpacity
                    style={[styles.planButton, styles.cancelPlanButton]}
                    onPress={handleCancelPlan}
                  >
                    <Text style={styles.cancelPlanButtonText}>CANCELAR PLANO</Text>
                  </TouchableOpacity>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={() => setShowValueModal(false)}
              >
                <Text style={styles.okButtonText}>FECHAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Boleto */}
      <Modal
        visible={showBankSlipModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowBankSlipModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                📄 Gerar Boleto
              </Text>
              <TouchableOpacity
                onPress={() => setShowBankSlipModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.boletoTitle, isLight && styles.boletoTitleLight]}>
                Escaneie o QR Code para visualizar os detalhes do boleto
              </Text>

              {/* QR Code Container */}
              <View style={[styles.qrCodeWrapper, isLight && styles.qrCodeWrapperLight]}>
                <QRCode
                  value="23793381286000001234567890123456789012345670"
                  size={160}
                  color="#000000"
                  backgroundColor="#FFFFFF"
                />
              </View>

              {/* Botões de Ação */}
              <View style={styles.actionButtonsContainer}>
                <TouchableOpacity
                  style={[styles.actionButton, styles.copyButton, isLight && styles.actionButtonLight]}
                  onPress={handleCopyBarcode}
                >
                  <Text style={styles.actionButtonIcon}>📋</Text>
                  <Text style={[styles.actionButtonText, isLight && styles.actionButtonTextLight]}>
                    Copiar Código
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[styles.actionButton, styles.shareButton, isLight && styles.actionButtonLight]}
                  onPress={handleShareBoleto}
                >
                  <Text style={styles.actionButtonIcon}>📤</Text>
                  <Text style={[styles.actionButtonText, isLight && styles.actionButtonTextLight]}>
                    Compartilhar
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Linha Digitável */}
              <View style={[styles.barcodeCard, isLight && styles.barcodeCardLight]}>
                <Text style={[styles.barcodeLabel, isLight && styles.barcodeLabelLight]}>
                  Linha Digitável:
                </Text>
                <TouchableOpacity
                  style={styles.barcodeValueContainer}
                  onPress={handleCopyLine}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.barcodeValue, isLight && styles.barcodeValueLight]}>
                    23793.38128 60000.012345 67890.123456 7 89012345670
                  </Text>
                  <Text style={styles.copyIcon}>📋</Text>
                </TouchableOpacity>
              </View>

              {/* Detalhes do Plano */}
              <View style={[styles.planDetailsCard, isLight && styles.planDetailsCardLight]}>
                <View style={styles.planDetailRow}>
                  <Text style={[styles.planDetailLabel, isLight && styles.planDetailLabelLight]}>
                    Plano:
                  </Text>
                  <Text style={[styles.planDetailValue, isLight && styles.planDetailValueLight]}>
                    {selectedPlan === 'basica' ? '📦 Básico' : selectedPlan === 'pro' ? '🚀 Pro' : '💎 Premium'}
                  </Text>
                </View>

                <View style={[styles.planDetailRow, styles.planValueRow]}>
                  <Text style={[styles.planDetailLabel, isLight && styles.planDetailLabelLight]}>
                    Valor:
                  </Text>
                  <Text style={[styles.planDetailValue, styles.planValueHighlight]}>
                    R$ {selectedPlan === 'basica' ? '29,99' : selectedPlan === 'pro' ? '59,99' : '99,99'}
                  </Text>
                </View>

                <View style={styles.planDetailRow}>
                  <Text style={[styles.planDetailLabel, isLight && styles.planDetailLabelLight]}>
                    Vencimento:
                  </Text>
                  <Text style={[styles.planDetailValue, isLight && styles.planDetailValueLight]}>
                    {(() => {
                      const dueDate = new Date();
                      dueDate.setDate(dueDate.getDate() + 7);
                      return dueDate.toLocaleDateString('pt-BR');
                    })()}
                  </Text>
                </View>

                <View style={[styles.planDetailRow, { borderBottomWidth: 0 }]}>
                  <Text style={[styles.planDetailLabel, isLight && styles.planDetailLabelLight]}>
                    Beneficiário:
                  </Text>
                  <Text style={[styles.planDetailValue, isLight && styles.planDetailValueLight]}>
                    Dover ERP
                  </Text>
                </View>
              </View>

              {/* Instruções */}
              <View style={[styles.instructionsCard, isLight && styles.instructionsCardLight]}>
                <View style={styles.instructionIconContainer}>
                  <Text style={styles.instructionIcon}>ℹ️</Text>
                </View>
                <Text style={[styles.instructionText, isLight && styles.instructionTextLight]}>
                  Escaneie o QR Code com seu app de banco para gerar o boleto automaticamente
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton, { flex: 1 }]}
                onPress={() => setShowBankSlipModal(false)}
              >
                <Text style={styles.okButtonText}>FECHAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Edição de Cartão */}
      <Modal
        visible={showEditCardModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowEditCardModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight, { maxWidth: '90%' }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                💳 Editar Cartão de Crédito
              </Text>
              <TouchableOpacity
                onPress={() => setShowEditCardModal(false)}
                style={[styles.closeButton, isLight && styles.closeButtonLight]}
              >
                <Text style={[styles.closeButtonText, isLight && styles.closeButtonTextLight]}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <Text style={[styles.modalDescription, isLight && styles.modalDescriptionLight, { marginBottom: 20 }]}>
                Atualize as informações do seu cartão de crédito
              </Text>

              {/* Número do Cartão */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Número do Cartão</Text>
                <TextInput
                  style={[styles.cardInput, isLight && styles.cardInputLight]}
                  value={cardNumber}
                  onChangeText={setCardNumber}
                  placeholder="0000 0000 0000 0000"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="numeric"
                  maxLength={19}
                />
              </View>

              {/* Nome do Titular */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Nome do Titular</Text>
                <TextInput
                  style={[styles.cardInput, isLight && styles.cardInputLight]}
                  value={cardHolder}
                  onChangeText={setCardHolder}
                  placeholder="NOME COMPLETO"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  autoCapitalize="characters"
                />
              </View>

              {/* Validade e CVV */}
              <View style={styles.inputRow}>
                <View style={[styles.inputGroup, { flex: 1, marginRight: 8 }]}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>Validade</Text>
                  <TextInput
                    style={[styles.cardInput, isLight && styles.cardInputLight]}
                    value={cardExpiry}
                    onChangeText={setCardExpiry}
                    placeholder="MM/AA"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    keyboardType="numeric"
                    maxLength={5}
                  />
                </View>

                <View style={[styles.inputGroup, { flex: 1, marginLeft: 8 }]}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>CVV</Text>
                  <TextInput
                    style={[styles.cardInput, isLight && styles.cardInputLight]}
                    value={cardCVV}
                    onChangeText={setCardCVV}
                    placeholder="123"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    keyboardType="numeric"
                    maxLength={4}
                    secureTextEntry
                  />
                </View>
              </View>

              {/* Informação de Segurança */}
              <View style={[styles.securityInfo, isLight && styles.securityInfoLight]}>
                <Text style={styles.securityIcon}>🔒</Text>
                <Text style={[styles.securityText, isLight && styles.securityTextLight]}>
                  Suas informações são criptografadas e protegidas
                </Text>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowEditCardModal(false)}
              >
                <Text style={styles.cancelButtonText}>CANCELAR</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.okButton]}
                onPress={handleSaveCard}
              >
                <Text style={styles.okButtonText}>SALVAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmação de Mudança de Plano */}
      <Modal
        visible={showConfirmPlanModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowConfirmPlanModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, isLight && styles.confirmModalContentLight]}>
            <View style={styles.confirmModalHeader}>
              <Text style={[styles.confirmModalTitle, isLight && styles.confirmModalTitleLight]}>
                Alterar Plano
              </Text>
            </View>

            <View style={styles.confirmModalBody}>
              <Text style={[styles.confirmModalText, isLight && styles.confirmModalTextLight]}>
                Deseja alterar para o plano {pendingPlan === 'basica' ? 'Básico' : pendingPlan === 'pro' ? 'Pro' : 'Premium'}?
              </Text>
            </View>

            <View style={styles.confirmModalActions}>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmCancelButton, isLight && styles.confirmCancelButtonLight]}
                onPress={() => {
                  setShowConfirmPlanModal(false);
                  setPendingPlan(null);
                }}
              >
                <Text style={[styles.confirmCancelButtonText, isLight && styles.confirmCancelButtonTextLight]}>
                  CANCELAR
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmOkButton]}
                onPress={confirmChangePlan}
              >
                <Text style={styles.confirmOkButtonText}>CONFIRMAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Confirmação de Cancelamento */}
      <Modal
        visible={showConfirmCancelModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowConfirmCancelModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, isLight && styles.confirmModalContentLight]}>
            <View style={styles.confirmModalHeader}>
              <Text style={[styles.confirmModalTitle, isLight && styles.confirmModalTitleLight]}>
                Cancelar Assinatura
              </Text>
            </View>

            <View style={styles.confirmModalBody}>
              <Text style={[styles.confirmModalText, isLight && styles.confirmModalTextLight]}>
                Tem certeza que deseja cancelar sua assinatura? Você perderá acesso aos recursos do plano atual.
              </Text>
            </View>

            <View style={styles.confirmModalActions}>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmCancelButton, isLight && styles.confirmCancelButtonLight]}
                onPress={() => setShowConfirmCancelModal(false)}
              >
                <Text style={[styles.confirmCancelButtonText, isLight && styles.confirmCancelButtonTextLight]}>
                  NÃO
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmDeleteButton]}
                onPress={confirmCancelPlan}
              >
                <Text style={styles.confirmDeleteButtonText}>SIM, CANCELAR</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Modal de Sucesso */}
      <Modal
        visible={showSuccessModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => setShowSuccessModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.confirmModalContent, isLight && styles.confirmModalContentLight]}>
            <View style={styles.confirmModalHeader}>
              <Text style={[styles.confirmModalTitle, isLight && styles.confirmModalTitleLight]}>
                ✓ Sucesso
              </Text>
            </View>

            <View style={styles.confirmModalBody}>
              <Text style={[styles.confirmModalText, isLight && styles.confirmModalTextLight]}>
                {successMessage}
              </Text>
            </View>

            <View style={styles.confirmModalActions}>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.confirmOkButton, { flex: 1 }]}
                onPress={() => setShowSuccessModal(false)}
              >
                <Text style={styles.confirmOkButtonText}>OK</Text>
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
  fixedHeader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 40) : 60,
    paddingHorizontal: 20,
    paddingBottom: 16,
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
    justifyContent: 'center',
  },
  fixedHeaderLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderBottomColor: 'rgba(0, 0, 0, 0.1)',
  },
  headerContent: {
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  headerTitleLight: {
    color: '#333',
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  headerSubtitleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  scrollView: {
    flex: 1,
  },
  scrollViewContent: {
    paddingTop: Platform.OS === 'android' 
      ? (StatusBar.currentHeight || 40) + 100
      : 140,
    paddingHorizontal: 20,
    paddingBottom: 40,
    flexGrow: 1,
  },
  subscriptionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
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
    marginBottom: 12,
  },
  subscriptionCardTitleLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  subscriptionValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 8,
  },
  subscriptionValueLight: {
    color: '#4A90E2',
  },
  subscriptionPeriod: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 16,
  },
  subscriptionPeriodLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  subscriptionStatus: {
    backgroundColor: '#25D366',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 16,
  },
  subscriptionStatusLight: {
    backgroundColor: '#25D366',
  },
  subscriptionStatusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  optionsSection: {
    marginBottom: 24,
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
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  optionCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  optionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  optionIcon: {
    fontSize: 28,
    marginRight: 16,
  },
  optionTextContainer: {
    flex: 1,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  optionTitleLight: {
    color: '#333',
  },
  optionDescription: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  optionDescriptionLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  optionArrow: {
    fontSize: 24,
    color: 'rgba(255, 255, 255, 0.5)',
  },
  optionArrowLight: {
    color: 'rgba(90, 132, 173, 0.5)',
  },
  infoSection: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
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
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 20,
    width: '90%',
    maxWidth: 400,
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
    fontSize: 20,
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
    padding: 20,
  },
  modalDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 22,
  },
  modalDescriptionLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  modalText: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 22,
  },
  modalTextLight: {
    color: 'rgba(90, 132, 173, 0.7)',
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
  valueCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  valueCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  valueLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 8,
  },
  valueLabelLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  valueAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#4A90E2',
    marginBottom: 4,
  },
  valueAmountLight: {
    color: '#4A90E2',
  },
  valuePeriod: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  valuePeriodLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  // Credit Card Styles
  creditCardSection: {
    marginBottom: 24,
  },
  carouselContainer: {
    height: 240,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'visible',
  },
  carouselContentContainer: {
    paddingLeft: 30, // Padding esquerdo para centralizar o primeiro cartão
    paddingRight: 30, // Padding direito para centralizar o último cartão
    alignItems: 'center',
    paddingVertical: 20,
  },
  carouselCardWrapper: {
    width: CARD_WIDTH, // Largura do cartão
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: CARD_SPACING, // Espaçamento para o próximo cartão
  },
  // Estilos para cartão Nubank
  cardNubank: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
  },
  nubankLogoContainer: {
    position: 'absolute',
    top: 20,
    left: 24,
  },
  nubankLogoText: {
    color: '#fff',
    fontSize: 32,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  nubankTypeContainer: {
    position: 'absolute',
    top: 20,
    right: 24,
  },
  nubankTypeText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
    textTransform: 'lowercase',
    letterSpacing: 1,
  },
  cardNumberBottom: {
    marginTop: 'auto',
  },
  cardNumberBottomText: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 1,
  },
  // Estilos para cartão PicPay
  cardPicPay: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
  },
  picpayLogoContainer: {
    alignItems: 'flex-start',
    marginTop: 20,
  },
  picpayLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  picpaySquare: {
    width: 24,
    height: 24,
    borderRadius: 4,
  },
  picpayText: {
    fontSize: 28,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  mastercardLogo: {
    flexDirection: 'row',
    position: 'absolute',
    bottom: 24,
    right: 24,
    alignItems: 'center',
  },
  mastercardCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  mastercardCircleOverlap: {
    marginLeft: -12,
  },
  creditCard: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    padding: 24,
    justifyContent: 'space-between',
    backgroundColor: '#667eea',
    position: 'relative',
  },
  creditCardLight: {
    backgroundColor: '#5A84AD',
  },
  cardChip: {
    width: 50,
    height: 40,
    marginBottom: 0,
  },
  chipGold: {
    width: 50,
    height: 40,
    backgroundColor: '#FFD700',
    borderRadius: 8,
    opacity: 0.8,
    borderWidth: 1,
    borderColor: '#FFA500',
  },
  cardLogo: {
    flexDirection: 'row',
    position: 'absolute',
    top: 20,
    right: 20,
  },
  logoCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    opacity: 0.9,
  },
  // Estilos para logo Visa
  visaLogo: {
    position: 'absolute',
    top: 20,
    right: 24,
    backgroundColor: '#1A1F71',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 4,
  },
  visaLogoText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
    letterSpacing: 2,
    fontStyle: 'italic',
  },
  cardNumber: {
    marginTop: 'auto',
    marginBottom: 0,
  },
  cardNumberText: {
    fontSize: 22,
    color: '#fff',
    fontWeight: '600',
    letterSpacing: 2,
  },
  cardInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  cardHolderInfo: {
    flex: 1,
  },
  cardExpiryInfo: {
    alignItems: 'flex-end',
  },
  cardLabel: {
    fontSize: 10,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  cardHolderName: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  cardExpiry: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
  },
  updateCardButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  updateCardButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  updateCardButtonText: {
    fontSize: 16,
    color: '#fff',
    fontWeight: '600',
  },
  // Edit Card Modal Styles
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
  cardInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cardInputLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    color: '#333',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  inputRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  securityInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderRadius: 12,
    padding: 12,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  securityInfoLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.3)',
  },
  securityIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  securityText: {
    flex: 1,
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    lineHeight: 18,
  },
  securityTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Plan Card Styles
  planCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  planCardLight: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  planCardActive: {
    borderColor: '#4A90E2',
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
  },
  planCardRecommended: {
    position: 'relative',
    borderColor: '#FFD700',
  },
  recommendedBadge: {
    position: 'absolute',
    top: -10,
    right: 20,
    backgroundColor: '#FFD700',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  recommendedBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#333',
    letterSpacing: 0.5,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  planName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  planNameLight: {
    color: '#333',
  },
  planPrice: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4A90E2',
  },
  planPriceLight: {
    color: '#5A84AD',
  },
  planPeriod: {
    fontSize: 16,
    fontWeight: 'normal',
    color: 'rgba(255, 255, 255, 0.7)',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  statusBadgeActive: {
    backgroundColor: '#4CAF50',
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#fff',
    letterSpacing: 0.5,
  },
  planFeatures: {
    marginBottom: 16,
  },
  planFeature: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
    lineHeight: 20,
  },
  planFeatureLight: {
    color: '#666',
  },
  planButton: {
    backgroundColor: 'rgba(74, 144, 226, 0.8)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  planButtonLight: {
    backgroundColor: '#5A84AD',
  },
  planButtonPro: {
    backgroundColor: '#4A90E2',
  },
  planButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  cancelPlanButton: {
    backgroundColor: 'rgba(244, 67, 54, 0.8)',
    borderWidth: 1,
    borderColor: 'rgba(244, 67, 54, 0.5)',
  },
  cancelPlanButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  // Confirm Modal Styles (seguindo padrão da screenshot)
  confirmModalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    width: '85%',
    maxWidth: 340,
    overflow: 'hidden',
  },
  confirmModalContentLight: {
    backgroundColor: '#fff',
  },
  confirmModalHeader: {
    padding: 20,
    paddingBottom: 12,
  },
  confirmModalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  confirmModalTitleLight: {
    color: '#333',
  },
  confirmModalBody: {
    paddingHorizontal: 20,
    paddingBottom: 24,
  },
  confirmModalText: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    lineHeight: 22,
  },
  confirmModalTextLight: {
    color: '#666',
  },
  confirmModalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  confirmModalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmCancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  confirmCancelButtonLight: {
    borderColor: '#5A84AD',
  },
  confirmCancelButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  confirmCancelButtonTextLight: {
    color: '#5A84AD',
  },
  confirmOkButton: {
    backgroundColor: '#4A90E2',
  },
  confirmOkButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  confirmDeleteButton: {
    backgroundColor: '#FF3B30',
  },
  confirmDeleteButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  // Boleto Modal Styles
  modalBodyContent: {
    paddingBottom: 20,
  },
  boletoTitle: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  boletoTitleLight: {
    color: '#666',
  },
  qrCodeWrapper: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
    alignSelf: 'center',
    width: SCREEN_WIDTH * 0.5,
    maxWidth: 200,
  },
  qrCodeWrapperLight: {
    backgroundColor: '#fff',
  },
  qrCodeImage: {
    width: '100%',
    aspectRatio: 1,
  },
  planDetailsCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  planDetailsCardLight: {
    backgroundColor: '#f8f9fa',
    borderColor: '#e9ecef',
  },
  planDetailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  planDetailLabel: {
    fontSize: 15,
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  planDetailLabelLight: {
    color: '#666',
  },
  planDetailValue: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  planDetailValueLight: {
    color: '#333',
  },
  planValueHighlight: {
    fontSize: 24,
    color: '#60A5FA',
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  planValueRow: {
    paddingVertical: 16,
    marginVertical: 4,
  },
  instructionsCard: {
    backgroundColor: 'rgba(74, 144, 226, 0.1)',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(74, 144, 226, 0.2)',
  },
  instructionsCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.08)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  instructionIconContainer: {
    marginRight: 12,
  },
  instructionIcon: {
    fontSize: 24,
  },
  instructionText: {
    flex: 1,
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 20,
  },
  instructionTextLight: {
    color: '#666',
  },
  // Botões de Ação
  actionButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  actionButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  copyButton: {
    backgroundColor: 'rgba(74, 144, 226, 0.2)',
    borderColor: 'rgba(74, 144, 226, 0.3)',
  },
  shareButton: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  actionButtonIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
  },
  actionButtonTextLight: {
    color: '#333',
  },
  // Linha Digitável
  barcodeCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  barcodeCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  barcodeLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 10,
  },
  barcodeLabelLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  barcodeValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 8,
    padding: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  barcodeValue: {
    flex: 1,
    fontSize: 13,
    fontWeight: '500',
    color: '#fff',
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    letterSpacing: 0.5,
  },
  barcodeValueLight: {
    color: '#333',
  },
  copyIcon: {
    fontSize: 18,
    marginLeft: 12,
  },
});

