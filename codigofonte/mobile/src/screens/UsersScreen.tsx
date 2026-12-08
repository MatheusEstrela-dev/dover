/**
 * Dover Mobile - Tela de Usuários
 * Tela para exibir lista de usuários do MongoDB
 */

import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import ScreenHeader from '../components/ScreenHeader';

interface User {
  id: string;
  name: string;
  email: string;
  username: string;
  age: number;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function UsersScreen() {
  const { isLight } = useTheme();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<User[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showUserActionsModal, setShowUserActionsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
  });

  // Definir gradientes baseados no tema
  const gradientColors = isLight 
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      console.log('👥 [UsersScreen] Iniciando carregamento de usuários...');
      setLoading(true);
      
      const usersData = await api.getUsuarios();
      
      console.log(`📊 [UsersScreen] Total de usuários recebidos: ${usersData?.length || 0}`);
      
      if (usersData && usersData.length > 0) {
        setUsers(usersData);
        console.log('✅ [UsersScreen] Usuários definidos no state');
      } else {
        console.warn('⚠️  [UsersScreen] Nenhum usuário recebido');
        setUsers([]);
        Alert.alert('Aviso', 'Nenhum usuário encontrado no sistema.');
      }
    } catch (error: any) {
      console.error('❌ [UsersScreen] Erro ao carregar usuários:', error);
      Alert.alert('Erro', `Não foi possível carregar os usuários: ${error.message || 'Erro desconhecido'}`);
      setUsers([]);
    } finally {
      setLoading(false);
      console.log('🏁 [UsersScreen] Carregamento finalizado');
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadUsers();
    setRefreshing(false);
  };

  const handleAddUser = () => {
    setFormData({
      name: '',
      email: '',
      age: '',
    });
    setShowCreateModal(true);
  };

  const handleSaveUser = async () => {
    if (!formData.name.trim() || !formData.email.trim()) {
      Alert.alert('Erro', 'Preencha nome e email.');
      return;
    }

    if (!formData.email.includes('@')) {
      Alert.alert('Erro', 'Email inválido.');
      return;
    }

    try {
      const userData = {
        name: formData.name.trim(),
        email: formData.email.trim(),
        age: formData.age ? parseInt(formData.age) : 25,
      };

      await api.createUsuario(userData);
      Alert.alert('Sucesso', 'Usuário criado com sucesso!');
      setShowCreateModal(false);
      loadUsers();
    } catch (error: any) {
      console.error('Erro ao criar usuário:', error);
      Alert.alert('Erro', `Não foi possível criar o usuário: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const handleUserPress = (user: User) => {
    setSelectedUser(user);
    setShowUserActionsModal(true);
  };

  const handleToggleUserStatus = async () => {
    if (!selectedUser) return;

    try {
      // Usar a rota REST que tem verificação de admin
      const response = await api.toggleUserStatus(selectedUser.id);
      
      const newStatus = response.user?.is_active ?? !selectedUser.is_active;

      Alert.alert(
        'Sucesso',
        response.message || `Usuário ${newStatus ? 'ativado' : 'desativado'} com sucesso!`
      );

      setShowUserActionsModal(false);
      setSelectedUser(null);
      loadUsers();
    } catch (error: any) {
      console.error('Erro ao atualizar status do usuário:', error);
      Alert.alert('Erro', `Não foi possível atualizar o usuário: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const getRoleColor = (role: string) => {
    const roleColors: { [key: string]: string } = {
      'admin': '#FF6B35',
      'user': '#4A90E2',
      'Administrator': '#FF6B35',
      'Operation': '#32CD32',
      'Project Manager': '#9B59B6',
      'Human Resource': '#FF9500',
      'System administrator': '#E74C3C',
    };
    return roleColors[role] || '#666';
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const renderUserCard = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={[styles.userCard, isLight && styles.userCardLight]}
      onPress={() => handleUserPress(item)}
      activeOpacity={0.7}
    >
      {/* Avatar */}
      <View style={[styles.avatarContainer, isLight && styles.avatarContainerLight]}>
        <View style={[styles.avatar, isLight && styles.avatarLight]}>
          <Text style={[styles.avatarText, isLight && styles.avatarTextLight]}>
            {getInitials(item.name)}
          </Text>
        </View>
      </View>

      {/* Nome */}
      <Text style={[styles.userName, isLight && styles.userNameLight]}>
        {item.name}
      </Text>

      {/* Email */}
      <Text style={[styles.userEmail, isLight && styles.userEmailLight]}>
        {item.email}
      </Text>

      {/* Role */}
      <View style={[styles.roleContainer, { backgroundColor: getRoleColor(item.role) }]}>
        <Text style={styles.roleText}>
          {item.role}
        </Text>
      </View>

      {/* Status */}
      <View style={styles.statusContainer}>
        <View style={[
          styles.statusDot,
          { backgroundColor: item.is_active ? '#32CD32' : '#FF3B30' }
        ]} />
        <Text style={[styles.statusText, isLight && styles.statusTextLight]}>
          {item.is_active ? 'Active' : 'Inactive'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderHeader = () => (
    <ScreenHeader
      icon="👥"
      title="Usuários do Sistema"
      total={users.length}
      totalLabel={users.length === 1 ? 'usuário ativo no sistema' : 'usuários ativos no sistema'}
    />
  );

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
          <ActivityIndicator 
            size="large" 
            color={isLight ? "#5A84AD" : "#fff"} 
          />
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            Carregando usuários...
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

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        {renderHeader()}
      </View>

      {/* Conteúdo Rolável */}
      <FlatList
        data={users}
        renderItem={renderUserCard}
        keyExtractor={(item) => item.id}
        numColumns={2}
        contentContainerStyle={styles.listContainer}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.row}
      />

      {/* Modal de Ações do Usuário */}
      <Modal
        visible={showUserActionsModal}
        animationType="fade"
        transparent={true}
        onRequestClose={() => {
          setShowUserActionsModal(false);
          setSelectedUser(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.userActionsModal, isLight && styles.userActionsModalLight]}>
            {selectedUser && (
              <>
                <View style={styles.userActionsHeader}>
                  <View style={[styles.avatar, isLight && styles.avatarLight, styles.modalAvatar]}>
                    <Text style={[styles.avatarText, isLight && styles.avatarTextLight]}>
                      {getInitials(selectedUser.name)}
                    </Text>
                  </View>
                  <Text style={[styles.modalUserName, isLight && styles.modalUserNameLight]}>
                    {selectedUser.name}
                  </Text>
                  <Text style={[styles.modalUserEmail, isLight && styles.modalUserEmailLight]}>
                    {selectedUser.email}
                  </Text>
                  <View style={[styles.roleContainer, { backgroundColor: getRoleColor(selectedUser.role) }]}>
                    <Text style={styles.roleText}>
                      {selectedUser.role}
                    </Text>
                  </View>
                </View>

                <View style={styles.userActionsBody}>
                  <TouchableOpacity
                    style={[
                      styles.actionButton,
                      selectedUser.is_active ? styles.deactivateButton : styles.activateButton
                    ]}
                    onPress={handleToggleUserStatus}
                  >
                    <Text style={styles.actionButtonIcon}>
                      {selectedUser.is_active ? '🚫' : '✅'}
                    </Text>
                    <Text style={styles.actionButtonText}>
                      {selectedUser.is_active ? 'Desativar Usuário' : 'Ativar Usuário'}
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelActionButton]}
                    onPress={() => {
                      setShowUserActionsModal(false);
                      setSelectedUser(null);
                    }}
                  >
                    <Text style={styles.actionButtonIcon}>❌</Text>
                    <Text style={[styles.actionButtonText, styles.cancelActionText]}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Modal de Criar Usuário */}
      <Modal
        visible={showCreateModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowCreateModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                Novo Usuário
              </Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Nome *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="Nome completo"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Email *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="email@exemplo.com"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Idade
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="25"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="numeric"
                  value={formData.age}
                  onChangeText={(text) => setFormData({ ...formData, age: text })}
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowCreateModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveUser}
              >
                <Text style={styles.saveButtonText}>Criar Usuário</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Botão Flutuante de Adicionar */}
      <TouchableOpacity
        style={[styles.floatingButton, isLight && styles.floatingButtonLight]}
        onPress={handleAddUser}
        activeOpacity={0.8}
      >
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
  fixedHeader: {
    paddingTop: 50,
    zIndex: 10,
  },
  fixedHeaderLight: {
    backgroundColor: 'transparent',
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },
  row: {
    justifyContent: 'space-between',
  },
  userCard: {
    backgroundColor: '#2a2a3e',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    width: '48%',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  userCardLight: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.1,
  },
  avatarContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  avatarContainerLight: {
    // Estilos para tema claro se necessário
  },
  avatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#4A90E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarLight: {
    backgroundColor: '#5A84AD',
  },
  avatarText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
  },
  avatarTextLight: {
    color: '#fff',
  },
  userName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  userNameLight: {
    color: '#333',
  },
  userEmail: {
    fontSize: 12,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 8,
  },
  userEmailLight: {
    color: '#666',
  },
  roleContainer: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'center',
    marginBottom: 8,
  },
  roleText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    color: '#ccc',
    fontWeight: '500',
  },
  statusTextLight: {
    color: '#666',
  },
  // Botão Flutuante
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#60A5FA',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000,
  },
  floatingButtonLight: {
    backgroundColor: '#5A84AD',
    shadowOpacity: 0.2,
  },
  floatingButtonText: {
    fontSize: 32,
    color: '#fff',
    fontWeight: 'bold',
    lineHeight: 36,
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
    padding: 20,
    width: '90%',
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalContentLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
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
  closeButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    maxHeight: '60%',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  inputLabelLight: {
    color: '#5A84AD',
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#fff',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  inputLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: '#5A84AD',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  saveButton: {
    backgroundColor: '#32CD32',
  },
  cancelButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  saveButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  // User Actions Modal
  userActionsModal: {
    backgroundColor: 'rgba(15, 23, 42, 0.98)',
    borderRadius: 20,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  userActionsModalLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  userActionsHeader: {
    alignItems: 'center',
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  modalUserName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
    marginBottom: 4,
  },
  modalUserNameLight: {
    color: '#5A84AD',
  },
  modalUserEmail: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
    marginBottom: 12,
  },
  modalUserEmailLight: {
    color: '#666',
  },
  userActionsBody: {
    gap: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderRadius: 12,
    gap: 10,
  },
  deactivateButton: {
    backgroundColor: '#FF3B30',
  },
  activateButton: {
    backgroundColor: '#32CD32',
  },
  cancelActionButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  actionButtonIcon: {
    fontSize: 20,
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelActionText: {
    color: '#fff',
  },
});