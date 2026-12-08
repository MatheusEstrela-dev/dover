/**
 * Dover Mobile - Tela de Autenticação (Login/Cadastro)
 * Design similar à imagem fornecida com tema escuro
 */

import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import React, { useState, useEffect, useRef } from 'react';
import {
    ActivityIndicator,
    Animated,
    Dimensions,
    Image,
    KeyboardAvoidingView,
    Modal,
    Platform,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import { useOAuth } from '../hooks/useOAuth';
import { OAuthUser } from '../services/oauth.service';

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // Estados para Login
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  
  // Estados para Cadastro
  const [registerName, setRegisterName] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState('');
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  // Estados para Modal de Mensagem
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageTitle, setMessageTitle] = useState('');
  const [messageText, setMessageText] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');

  const { signIn, signUp } = useAuth();
  const { theme, toggleTheme, isLight, isDark } = useTheme();

  // Hook OAuth
  const oauth = useOAuth(async (user: OAuthUser, backendToken: string) => {
    // Callback de sucesso: fazer login no app
    try {
      await api.setAuthToken(backendToken);
      await signIn(); // Atualiza contexto de autenticação
      // Mensagem de boas-vindas removida
    } catch (error: any) {
      showMessage(
        'Ops! 😔',
        'Não foi possível completar a autenticação. Tente novamente.',
        'error'
      );
    }
  });

  // Dimensões da tela
  const { width, height } = Dimensions.get('window');
  
  // Animações do logo splash
  const fullScreenScale = Math.max(width, height) / 240; // Calcula escala para tela inteira
  const logoScale = useRef(new Animated.Value(fullScreenScale)).current;
  const logoRotation = useRef(new Animated.Value(0)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const floatingAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // FASE 1: Splash Screen - Logo grande girando (2.5 segundos)
    Animated.parallel([
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 2500,
        useNativeDriver: true,
      }),
      Animated.timing(logoRotation, {
        toValue: 2, // 2 voltas (720°)
        duration: 2500,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // FASE 2: Transição - Logo encolhe e vai para o centro (1.2 segundos)
      Animated.timing(logoScale, {
        toValue: 1, // Tamanho normal
        duration: 1200,
        useNativeDriver: true,
      }).start(() => {
        // FASE 3: Animações contínuas (flutuação)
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
      });
    });
  }, []);

  const showMessage = (title: string, text: string, type: 'success' | 'error' | 'info' = 'info') => {
    setMessageTitle(title);
    setMessageText(text);
    setMessageType(type);
    setShowMessageModal(true);
  };

  const handleLogin = async () => {
    if (!loginUsername || !loginPassword) {
      showMessage(
        'Ops! 😊',
        'Por favor, preencha todos os campos para continuar.',
        'info'
      );
      return;
    }

    setLoading(true);
    try {
      await signIn(loginUsername, loginPassword);
      // Mensagem de boas-vindas removida
    } catch (error: any) {
      const errorMessage = error.message || 'Credenciais inválidas';
      let friendlyMessage = 'Não foi possível fazer login.';
      
      if (errorMessage.includes('credenciais') || errorMessage.includes('inválid')) {
        friendlyMessage = 'E-mail ou senha incorretos. Por favor, verifique e tente novamente.';
      } else if (errorMessage.includes('network') || errorMessage.includes('conexão')) {
        friendlyMessage = 'Problema de conexão. Verifique sua internet e tente novamente.';
      } else {
        friendlyMessage = errorMessage;
      }
      
      showMessage(
        'Ops! 😔',
        friendlyMessage,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!registerName || !registerEmail || !registerPassword || !registerConfirmPassword) {
      showMessage(
        'Ops! 😊',
        'Por favor, preencha todos os campos para criar sua conta.',
        'info'
      );
      return;
    }

    if (registerPassword !== registerConfirmPassword) {
      showMessage(
        'Atenção! ⚠️',
        'As senhas não coincidem. Por favor, verifique e tente novamente.',
        'error'
      );
      return;
    }

    if (registerPassword.length < 6) {
      showMessage(
        'Senha muito curta 🔒',
        'Por segurança, sua senha deve ter pelo menos 6 caracteres.',
        'error'
      );
      return;
    }

    setLoading(true);
    try {
      const registerData: api.RegisterData = {
        name: registerName,
        email: registerEmail,
        username: registerEmail, // Usar email como username
        password: registerPassword,
        age: 25, // Idade padrão
      };
      
      await signUp(registerData);
      
      // Mostrar mensagem de sucesso
      showMessage(
        'Parabéns! 🎉',
        'CADASTRO REALIZADO, BEM VINDO AO DOVER\n\nFaça login para continuar.',
        'success'
      );
      
      // Salvar email para pré-preencher no login
      const emailParaLogin = registerEmail;
      
      // Limpar campos e voltar para tela de Login
      setTimeout(() => {
        setRegisterName('');
        setRegisterPassword('');
        setRegisterConfirmPassword('');
        // Manter o email para facilitar o login
        setLoginUsername(emailParaLogin);
        setRegisterEmail(''); // Limpar apenas após salvar
        setIsLogin(true); // Volta para a tela de Login
      }, 2000);
    } catch (error: any) {
      const errorMessage = error.message || 'Erro ao criar conta';
      let friendlyMessage = 'Não foi possível criar sua conta.';
      
      if (errorMessage.includes('já cadastrado') || errorMessage.includes('already')) {
        friendlyMessage = 'Este e-mail já está cadastrado. Tente fazer login ou use outro e-mail.';
      } else if (errorMessage.includes('email') || errorMessage.includes('inválid')) {
        friendlyMessage = 'Por favor, verifique se o e-mail está correto.';
      } else if (errorMessage.includes('network') || errorMessage.includes('conexão')) {
        friendlyMessage = 'Problema de conexão. Verifique sua internet e tente novamente.';
      } else {
        friendlyMessage = errorMessage;
      }
      
      showMessage(
        'Ops! 😔',
        friendlyMessage,
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleFacebookLogin = async () => {
    try {
      await oauth.facebookLogin();
      if (oauth.facebookError) {
        showMessage(
          'Ops! 😔',
          'Não foi possível fazer login com Facebook. Tente novamente.',
          'error'
        );
      }
    } catch (error: any) {
      showMessage(
        'Ops! 😔',
        error.message || 'Não foi possível fazer login com Facebook. Tente novamente.',
        'error'
      );
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await oauth.googleLogin();
      if (oauth.googleError) {
        showMessage(
          'Ops! 😔',
          'Não foi possível fazer login com Google. Tente novamente.',
          'error'
        );
      }
    } catch (error: any) {
      showMessage(
        'Ops! 😔',
        error.message || 'Não foi possível fazer login com Google. Tente novamente.',
        'error'
      );
    }
  };

  const renderLoginForm = () => (
    <View style={styles.form}>
      <TextInput
        style={[styles.input, isLight && styles.inputLight]}
        placeholder="E-mail ou Usuário"
        placeholderTextColor={isLight ? "#666" : "#999"}
        value={loginUsername}
        onChangeText={setLoginUsername}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, styles.passwordInput, isLight && styles.inputLight]}
          placeholder="Senha"
          placeholderTextColor={isLight ? "#666" : "#999"}
          secureTextEntry={!showLoginPassword}
          value={loginPassword}
          onChangeText={setLoginPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowLoginPassword(!showLoginPassword)}
        >
          <Ionicons
            name={showLoginPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={isLight ? "#666" : "#999"}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, isLight && styles.buttonLight, loading && styles.buttonDisabled]}
        onPress={handleLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={isLight ? "#333" : "#fff"} />
        ) : (
          <Text style={[styles.buttonText, isLight && styles.buttonTextLight]}>ENTRAR</Text>
        )}
      </TouchableOpacity>

      {/* Divisor */}
      <View style={styles.dividerContainer}>
        <View style={[styles.divider, isLight && styles.dividerLight]} />
        <Text style={[styles.dividerText, isLight && styles.dividerTextLight]}>ou</Text>
        <View style={[styles.divider, isLight && styles.dividerLight]} />
      </View>

      {/* Botões OAuth */}
      <View style={styles.oauthContainer}>
        <TouchableOpacity
          style={[styles.oauthButton, isLight && styles.oauthButtonLight]}
          onPress={handleFacebookLogin}
          disabled={loading || oauth.facebookLoading || oauth.googleLoading}
        >
          {oauth.facebookLoading ? (
            <ActivityIndicator size="small" color="#1877F2" />
          ) : (
            <FontAwesome5 name="facebook" size={32} color="#1877F2" />
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.oauthButton, isLight && styles.oauthButtonLight]}
          onPress={handleGoogleLogin}
          disabled={loading || oauth.googleLoading || oauth.facebookLoading}
        >
          {oauth.googleLoading ? (
            <ActivityIndicator size="small" color="#DB4437" />
          ) : (
            <FontAwesome5 name="google" size={32} color="#DB4437" />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRegisterForm = () => (
    <View style={styles.form}>
      <TextInput
        style={[styles.input, isLight && styles.inputLight]}
        placeholder="Nome Completo"
        placeholderTextColor={isLight ? "#666" : "#999"}
        value={registerName}
        onChangeText={setRegisterName}
        autoCapitalize="words"
      />

      <TextInput
        style={[styles.input, isLight && styles.inputLight]}
        placeholder="E-mail"
        placeholderTextColor={isLight ? "#666" : "#999"}
        value={registerEmail}
        onChangeText={setRegisterEmail}
        autoCapitalize="none"
        autoCorrect={false}
        keyboardType="email-address"
      />

      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, styles.passwordInput, isLight && styles.inputLight]}
          placeholder="Senha"
          placeholderTextColor={isLight ? "#666" : "#999"}
          secureTextEntry={!showRegisterPassword}
          value={registerPassword}
          onChangeText={setRegisterPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowRegisterPassword(!showRegisterPassword)}
        >
          <Ionicons
            name={showRegisterPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={isLight ? "#666" : "#999"}
          />
        </TouchableOpacity>
      </View>

      <View style={styles.passwordContainer}>
        <TextInput
          style={[styles.input, styles.passwordInput, isLight && styles.inputLight]}
          placeholder="Confirmar Senha"
          placeholderTextColor={isLight ? "#666" : "#999"}
          secureTextEntry={!showConfirmPassword}
          value={registerConfirmPassword}
          onChangeText={setRegisterConfirmPassword}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={styles.eyeIcon}
          onPress={() => setShowConfirmPassword(!showConfirmPassword)}
        >
          <Ionicons
            name={showConfirmPassword ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color={isLight ? "#666" : "#999"}
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.button, isLight && styles.buttonLight, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={isLight ? "#333" : "#fff"} />
        ) : (
          <Text style={[styles.buttonText, isLight && styles.buttonTextLight]}>CADASTRAR</Text>
        )}
      </TouchableOpacity>
    </View>
  );

  // Definir gradientes baseados no tema
  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA'] // Tema claro: 5A84AD -> DADADA (mais claro)
    : ['#0F172A', '#19334C']; // Tema escuro: 0F172A -> 19334C

  return (
    <LinearGradient
      colors={gradientColors}
      style={styles.container}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardContainer}
      >
         <StatusBar 
           barStyle={isLight ? "dark-content" : "light-content"} 
           backgroundColor={isLight ? "#5A84AD" : "#0F172A"} 
         />
        
        <View style={styles.content}>
        {/* Header com ícone de perfil animado */}
        <View style={styles.header}>
          <View style={styles.profileIconContainer}>
            <Animated.View
              style={[
                styles.profileIcon,
                {
                  transform: [
                    {
                      scale: logoScale,
                    },
                    {
                      rotate: logoRotation.interpolate({
                        inputRange: [0, 2],
                        outputRange: ['0deg', '720deg'],
                      }),
                    },
                    {
                      translateY: floatingAnimation.interpolate({
                        inputRange: [0, 1],
                        outputRange: [0, -10], // Flutuação sutil
                      }),
                    },
                  ],
                  opacity: logoOpacity,
                },
              ]}
            >
              <Image 
                source={require('../../assets/icon.png')} 
                style={styles.profileIconImage}
                resizeMode="contain"
              />
            </Animated.View>
          </View>
          
          {/* Botão de tema/dicas - Trip Switch */}
          <TouchableOpacity style={styles.themeButton} onPress={toggleTheme}>
            <Text style={[styles.themeIcon, isLight && styles.themeIconLight]}>
              {isLight ? '🌙' : '💡'}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Navegação Login/Cadastro */}
        <View style={styles.navigation}>
          <TouchableOpacity
            style={[styles.navButton, isLogin && styles.navButtonActive]}
            onPress={() => setIsLogin(true)}
          >
            <Text style={styles.navIcon}>👤</Text>
            <Text style={[styles.navText, isLogin && styles.navTextActive]}>
              Login
            </Text>
            {isLogin && <View style={styles.navUnderline} />}
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.navButton, !isLogin && styles.navButtonActive]}
            onPress={() => setIsLogin(false)}
          >
            <Text style={styles.navIcon}>➕</Text>
            <Text style={[styles.navText, !isLogin && styles.navTextActive]}>
              Cadastro
            </Text>
            {!isLogin && <View style={styles.navUnderline} />}
          </TouchableOpacity>
        </View>

        {/* Formulário */}
        {isLogin ? renderLoginForm() : renderRegisterForm()}
        </View>
      </KeyboardAvoidingView>

      {/* Modal de Mensagem Customizado */}
      <Modal
        visible={showMessageModal}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowMessageModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.messageModalContent, isLight && styles.messageModalContentLight]}>
            <Text style={[styles.messageModalTitle, isLight && styles.messageModalTitleLight]}>
              {messageTitle}
            </Text>
            <Text style={[styles.messageModalText, isLight && styles.messageModalTextLight]}>
              {messageText}
            </Text>
            <TouchableOpacity
              style={[
                styles.messageModalButton,
                messageType === 'success' && styles.messageModalButtonSuccess,
                messageType === 'error' && styles.messageModalButtonError,
                isLight && styles.messageModalButtonLight
              ]}
              onPress={() => setShowMessageModal(false)}
              activeOpacity={0.8}
            >
              <Text style={styles.messageModalButtonText}>
                OK
              </Text>
            </TouchableOpacity>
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
  keyboardContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
    position: 'relative',
  },
  profileIconContainer: {
    flex: 1,
    alignItems: 'center',
  },
  profileIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#1877F2',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  profileIconImage: {
    width: 80,
    height: 80,
  },
  profileIconText: {
    fontSize: 32,
    color: '#fff',
  },
  themeButton: {
    padding: 10,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  themeIcon: {
    fontSize: 24,
    color: '#fff',
  },
  themeIconLight: {
    color: '#FFD700', // Dourado para o tema claro
  },
  navigation: {
    flexDirection: 'row',
    marginBottom: 30,
    justifyContent: 'center',
  },
  navButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginHorizontal: 10,
  },
  navButtonActive: {
    // Estilo ativo
  },
  navIcon: {
    fontSize: 16,
    color: '#fff',
    marginRight: 8,
  },
  navText: {
    fontSize: 16,
    color: '#999',
    fontWeight: '500',
  },
  navTextActive: {
    color: '#fff',
  },
  navUnderline: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: '#fff',
  },
  form: {
    marginBottom: 20,
  },
  input: {
    backgroundColor: '#333',
    borderRadius: 8,
    padding: 16,
    fontSize: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#555',
    color: '#fff',
  },
  inputLight: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    color: '#333',
  },
  passwordContainer: {
    position: 'relative',
    marginBottom: 12,
  },
  passwordInput: {
    paddingRight: 50,
    marginBottom: 0,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    top: 16,
    padding: 4,
  },
  button: {
    backgroundColor: '#000',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#fff',
  },
  buttonLight: {
    backgroundColor: '#5A84AD',
    borderColor: '#4A74A3',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonTextLight: {
    color: '#fff',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: '#555',
  },
  dividerLight: {
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 15,
    color: '#999',
    fontSize: 14,
  },
  dividerTextLight: {
    color: '#666',
  },
  oauthContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
  },
  oauthButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#333',
    borderWidth: 1,
    borderColor: '#555',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.3,
    shadowRadius: 3.84,
    elevation: 5,
  },
  oauthButtonLight: {
    backgroundColor: '#fff',
    borderColor: '#ddd',
    shadowOpacity: 0.1,
  },
  // Modal de Mensagem
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  messageModalContent: {
    backgroundColor: '#1a1a2e',
    borderRadius: 16,
    width: '85%',
    maxWidth: 400,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  messageModalContentLight: {
    backgroundColor: '#fff',
    borderColor: 'rgba(0, 0, 0, 0.1)',
  },
  messageModalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  messageModalTitleLight: {
    color: '#333',
  },
  messageModalText: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 24,
    textAlign: 'center',
    lineHeight: 22,
  },
  messageModalTextLight: {
    color: '#666',
  },
  messageModalButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 8,
    backgroundColor: '#4A90E2',
    minWidth: 100,
    alignItems: 'center',
  },
  messageModalButtonSuccess: {
    backgroundColor: '#10B981',
  },
  messageModalButtonError: {
    backgroundColor: '#EF4444',
  },
  messageModalButtonLight: {
    backgroundColor: '#5A84AD',
  },
  messageModalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});