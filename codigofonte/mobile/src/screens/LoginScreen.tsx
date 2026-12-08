/**
 * Dover Mobile - Tela de Login
 * Design inspirado em UI/UX moderno com gradiente
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  Dimensions,
  Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import * as LocalAuthentication from 'expo-local-authentication';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../context/AuthContext';

const { width, height } = Dimensions.get('window');

export default function LoginScreen() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [savedCredentials, setSavedCredentials] = useState<{username: string, password: string} | null>(null);

  const { signIn } = useAuth();

  // Animações - FASE 1: Splash Screen
  const splashAnimation = useRef(new Animated.Value(0)).current;
  // Calcula escala para ocupar TODA a tela - MUITO MAIOR
  const fullScreenScale = Math.max(width, height) / 120; // Dividindo por 120 ao invés de 240 = 2x maior!
  const compassScale = useRef(new Animated.Value(fullScreenScale)).current; // Começa GIGANTE
  const compassRotation = useRef(new Animated.Value(0)).current;
  const compassPosition = useRef(new Animated.Value(0)).current; // Posição Y

  // FASE 2: Transição e FASE 3: Animações contínuas
  const cardAnimation = useRef(new Animated.Value(0)).current;
  const floatingAnimation = useRef(new Animated.Value(0)).current;
  const pulseAnimation = useRef(new Animated.Value(0)).current;

  // Verificar biometria e credenciais salvas
  useEffect(() => {
    checkBiometricAndCredentials();
  }, []);

  const checkBiometricAndCredentials = async () => {
    try {
      // Verificar se biometria está disponível
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const available = compatible && enrolled;
      setBiometricAvailable(available);

      // Verificar se biometria está habilitada nas preferências
      const biometricEnabledSetting = await AsyncStorage.getItem('@Dover:biometricEnabled');
      const isEnabled = biometricEnabledSetting === 'true';
      setBiometricEnabled(isEnabled);

      // Carregar credenciais salvas (se existirem)
      const savedUser = await AsyncStorage.getItem('@Dover:savedUsername');
      const savedPass = await AsyncStorage.getItem('@Dover:savedPassword');

      if (savedUser && savedPass) {
        setSavedCredentials({ username: savedUser, password: savedPass });

        // Se biometria está habilitada e disponível, mostrar prompt automaticamente
        if (isEnabled && available) {
          setTimeout(() => {
            handleBiometricLogin();
          }, 2500); // Aguarda 2.5s após splash para não interferir na animação
        }
      }

      console.log('🔐 Biometria:', { available, enabled: isEnabled, hasSavedCredentials: !!(savedUser && savedPass) });
    } catch (error) {
      console.error('Erro ao verificar biometria:', error);
    }
  };

  const handleBiometricLogin = async () => {
    if (!biometricAvailable) {
      Alert.alert('Erro', 'Biometria não disponível neste dispositivo');
      return;
    }

    if (!savedCredentials) {
      Alert.alert(
        'Credenciais não salvas',
        'Faça login com usuário e senha primeiro para habilitar login biométrico.'
      );
      return;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Autentique-se para acessar o Dover',
        cancelLabel: 'Cancelar',
        fallbackLabel: 'Usar senha',
        disableDeviceFallback: false,
      });

      if (result.success) {
        console.log('✅ Autenticação biométrica bem-sucedida');
        // Fazer login automático com credenciais salvas
        setLoading(true);
        try {
          await signIn(savedCredentials.username, savedCredentials.password);
        } catch (error: any) {
          Alert.alert('Erro no login', error.message || 'Falha ao autenticar');
        } finally {
          setLoading(false);
        }
      } else {
        console.log('❌ Autenticação biométrica cancelada ou falhou');
      }
    } catch (error: any) {
      console.error('Erro na autenticação biométrica:', error);
      Alert.alert('Erro', 'Falha na autenticação biométrica');
    }
  };

  useEffect(() => {
    console.log('🎬 Iniciando animação do splash screen');
    console.log('📊 Escala inicial do logo:', fullScreenScale);
    console.log('📐 Tamanho da tela:', { width, height });
    console.log('🖼️ Tamanho do logo inicial:', 240 * fullScreenScale, 'px');

    // ========== FASE 1: SPLASH SCREEN (2.0s) ==========
    // LOGO DOVER GIGANTE no centro
    Animated.parallel([
      Animated.timing(splashAnimation, {
        toValue: 1,
        duration: 2000, // Tempo do fade-in
        useNativeDriver: true,
      }),
      // Sem rotação para ficar mais limpo e profissional
    ]).start(({ finished }) => {
      if (!finished) return;
      console.log('✅ Fase 1 completa - iniciando transição');

      // ========== FASE 2: TRANSIÇÃO (1200ms) ==========
      // LOGO encolhe e sobe para o topo
      Animated.parallel([
        Animated.timing(compassScale, {
          toValue: 1, // Encolhe para tamanho normal
          duration: 1200, // Aumentado de 800 para 1200ms
          useNativeDriver: true,
        }),
        Animated.timing(compassPosition, {
          toValue: 1, // Sobe para o topo
          duration: 1200, // Aumentado de 800 para 1200ms
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished) return;
        console.log('✅ Fase 2 completa - iniciando loops');

        // ========== FASE 3: ANIMAÇÕES CONTÍNUAS ==========
        // Flutuação sutil do logo
        Animated.loop(
          Animated.sequence([
            Animated.timing(floatingAnimation, {
              toValue: 1,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(floatingAnimation, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            }),
          ])
        ).start();

        // Pulso no logo (escala sutil)
        Animated.loop(
          Animated.sequence([
            Animated.timing(pulseAnimation, {
              toValue: 1,
              duration: 1500,
              useNativeDriver: true,
            }),
            Animated.timing(pulseAnimation, {
              toValue: 0,
              duration: 1500,
              useNativeDriver: true,
            }),
          ])
        ).start();
      });

      // Card sobe junto com o logo (delay 300ms)
      Animated.timing(cardAnimation, {
        toValue: 1,
        duration: 1200, // Aumentado de 800 para 1200ms
        delay: 300, // Aumentado de 200 para 300ms
        useNativeDriver: true,
      }).start();
    });
  }, [splashAnimation, compassRotation, compassScale, compassPosition, cardAnimation, floatingAnimation, pulseAnimation, fullScreenScale]);

  // ========== INTERPOLAÇÕES ==========

  // FASE 1: Splash - Opacidade (fade-in)
  const splashOpacity = splashAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
  });

  // FASE 1: Rotação (2 voltas)
  const compassRotate = compassRotation.interpolate({
    inputRange: [0, 1, 2],
    outputRange: ['0deg', '360deg', '720deg'],
  });

  // FASE 2: Posição Y (centro → posição do círculo na tela de login)
  const compassTranslateY = compassPosition.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -height * 0.35], // Sobe 35% da altura para ficar na posição correta
  });

  // FASE 2: Card (sobe de baixo)
  const cardTranslateY = cardAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [height, 0],
  });

  const cardOpacity = cardAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.8, 1],
  });

  // FASE 3: Flutuação contínua
  const floatingTranslateY = floatingAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -10],
  });

  // Combina posição da transição + flutuação
  const combinedTranslateY = Animated.add(compassTranslateY, floatingTranslateY);

  // FASE 3: Pulso do anel dourado
  const pulseScale = pulseAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const pulseOpacity = pulseAnimation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [1, 0.7, 1],
  });

  async function handleLogin() {
    if (!username || !password) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    setLoading(true);
    try {
      await signIn(username, password);

      // Se biometria está habilitada, salvar credenciais para próximo login
      if (biometricEnabled) {
        await AsyncStorage.setItem('@Dover:savedUsername', username);
        await AsyncStorage.setItem('@Dover:savedPassword', password);
        console.log('✅ Credenciais salvas para login biométrico');
      }

      // Navegação será tratada automaticamente pelo AuthContext
    } catch (error: any) {
      Alert.alert('Erro no login', error.message || 'Credenciais inválidas');
    } finally {
      setLoading(false);
    }
  }

  return (
    <LinearGradient
      colors={['#1e3c72', '#2a5298', '#7e8ba3']}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <View style={styles.content}>
          {/* SPLASH SCREEN - Logo Dover */}
          <Animated.View
            style={[
              styles.illustrationContainer,
              {
                opacity: splashOpacity,
                transform: [
                  { translateY: combinedTranslateY },
                  { scale: compassScale },
                  // Sem rotação para animação mais limpa
                ],
              },
            ]}
          >
            <Image
              source={require('../../assets/icon.png')}
              style={styles.logoImage}
              resizeMode="contain"
            />
          </Animated.View>

          {/* Card de Login ANIMADO */}
          <Animated.View
            style={[
              styles.loginCard,
              {
                opacity: cardOpacity,
                transform: [{ translateY: cardTranslateY }],
              },
            ]}
          >
            <Text style={styles.welcomeText}>Bem-vindo</Text>
            <Text style={styles.subtitle}>Acesse sua conta Dover</Text>

            {/* Form */}
            <View style={styles.form}>
              <View style={styles.inputContainer}>
                <Ionicons name="person-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="E-mail ou Usuário"
                  placeholderTextColor="#999"
                  value={username}
                  onChangeText={setUsername}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
              </View>

              <View style={styles.inputContainer}>
                <Ionicons name="lock-closed-outline" size={20} color="#666" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="Senha"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  autoCapitalize="none"
                />
                <TouchableOpacity
                  style={styles.eyeIcon}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color="#666"
                  />
                </TouchableOpacity>
              </View>

              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>Esqueceu a senha?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, loading && styles.buttonDisabled]}
                onPress={handleLogin}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#1e3c72', '#2a5298']}
                  style={styles.buttonGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <>
                      <Text style={styles.buttonText}>ENTRAR</Text>
                      <Ionicons name="arrow-forward" size={20} color="#fff" style={styles.buttonIcon} />
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* Divider */}
              <View style={styles.divider}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>ou</Text>
                <View style={styles.dividerLine} />
              </View>

              {/* Biometric Login */}
              {biometricAvailable && biometricEnabled && savedCredentials && (
                <TouchableOpacity
                  style={styles.biometricButton}
                  onPress={handleBiometricLogin}
                  disabled={loading}
                >
                  <Ionicons name="finger-print" size={32} color="#1e3c72" />
                  <Text style={styles.biometricText}>Entrar com Biometria</Text>
                </TouchableOpacity>
              )}

              {/* Social Login */}
              <View style={styles.socialContainer}>
                <TouchableOpacity style={styles.socialButton}>
                  <Ionicons name="logo-google" size={24} color="#DB4437" />
                </TouchableOpacity>
                <TouchableOpacity style={styles.socialButton}>
                  <Ionicons name="logo-facebook" size={24} color="#4267B2" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Não tem uma conta? </Text>
              <TouchableOpacity>
                <Text style={styles.footerLink}>Cadastre-se</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
    overflow: 'visible', // Permite que a animação do logo seja visível
  },

  // === LOGO / SPLASH SCREEN ===
  illustrationContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 20,
    paddingBottom: 30,
    flex: 1,
    overflow: 'visible', // IMPORTANTE: permite que o logo expandido seja visível
  },
  logoImage: {
    width: 120, // Tamanho base menor para escalar MUITO (120 * ~6-8 = tela inteira)
    height: 120,
  },
  compassContainer: {
    width: 240, // Aumentado de 180 para 240
    height: 240, // Aumentado de 180 para 240
    justifyContent: 'center',
    alignItems: 'center',
  },
  compassOuterRing: {
    position: 'absolute',
    width: 240, // Aumentado de 180 para 240
    height: 240, // Aumentado de 180 para 240
    borderRadius: 120, // Metade da largura
    borderWidth: 10, // Aumentado de 8 para 10
    borderColor: '#4A90E2', // Azul ao invés de dourado
    backgroundColor: 'transparent',
  },
  cardinalMarks: {
    position: 'absolute',
    width: 240, // Aumentado para combinar com compassContainer
    height: 240, // Aumentado para combinar com compassContainer
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardinalText: {
    position: 'absolute',
    fontSize: 26, // Aumentado de 22 para 26
    fontWeight: 'bold',
    color: '#4A90E2', // Azul ao invés de dourado
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  northMark: {
    top: 5,
    left: '47%',
    color: '#4A90E2', // Azul
    fontSize: 32, // Aumentado de 28 para 32
    fontWeight: '900',
  },
  eastMark: {
    right: 10,
    top: '44%',
    color: '#4A90E2', // Azul
  },
  southMark: {
    bottom: 5,
    left: '47%',
    color: '#4A90E2', // Azul
  },
  westMark: {
    left: 10,
    top: '44%',
    color: '#4A90E2', // Azul
  },
  needleContainer: {
    width: 80,
    height: 80,
    justifyContent: 'center',
    alignItems: 'center',
  },
  needleNorth: {
    position: 'absolute',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderBottomWidth: 50,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#FF6B6B',
    top: 0,
  },
  needleSouth: {
    position: 'absolute',
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 10,
    borderRightWidth: 10,
    borderTopWidth: 50,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#FFFFFF',
    bottom: 0,
  },
  needleCenter: {
    width: 20, // Aumentado de 16 para 20
    height: 20, // Aumentado de 16 para 20
    borderRadius: 10, // Metade do width/height
    backgroundColor: '#4A90E2', // Azul ao invés de dourado
    zIndex: 10,
    borderWidth: 3, // Aumentado de 2 para 3
    borderColor: '#FFFFFF',
  },
  decorativeIcon: {
    position: 'absolute',
    bottom: -15,
    backgroundColor: 'transparent', // REMOVIDO O FUNDO BRANCO
    padding: 0, // Removido padding
    borderRadius: 0, // Removido borderRadius
    shadowColor: 'transparent', // Removido shadow
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },

  // === CARD DE LOGIN ===
  loginCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 10,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1e3c72',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 24,
  },

  // === FORM ===
  form: {
    marginBottom: 16,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    paddingHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: '#333',
  },
  forgotPassword: {
    alignSelf: 'flex-end',
    marginBottom: 20,
  },
  forgotPasswordText: {
    color: '#2a5298',
    fontSize: 13,
    fontWeight: '600',
  },

  // === BOTÃO ===
  button: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#1e3c72',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  buttonIcon: {
    marginLeft: 8,
  },

  // === DIVIDER ===
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 12,
    color: '#999',
    fontSize: 13,
  },

  // === SOCIAL LOGIN ===
  socialContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 20,
  },
  socialButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#f5f5f5',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },

  // === BIOMETRIC LOGIN ===
  biometricButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f0f7ff',
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#1e3c72',
    gap: 12,
  },
  biometricText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e3c72',
  },

  // === FOOTER ===
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 8,
  },
  footerText: {
    color: '#666',
    fontSize: 14,
  },
  footerLink: {
    color: '#1e3c72',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
