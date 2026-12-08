import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Image,
    Modal,
    ScrollView,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Linking
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import MiniMap from '../components/MiniMap';
import ScreenHeader from '../components/ScreenHeader';
import { getErrorMessage, logError } from '../utils/errorHandler';
import { SUCCESS_MESSAGES } from '../constants/apiConstants';
import { validateRequiredFields, sanitizeFormData } from '../utils/validators';
import { Store, StoreFormData } from '../types';

const { width } = Dimensions.get('window');

export default function StoreScreen() {
  const { theme } = useTheme();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingStore, setEditingStore] = useState<Store | null>(null);
  const [formData, setFormData] = useState<StoreFormData>({
    name: '',
    cep: '',
    rua: '',
    numero: '',
    cidade: '',
    estado: '',
  });

  const isLight = theme.mode === 'light';
  const gradientColors = isLight
    ? ['#16385C', '#34495E'] as const
    : ['#0F172A', '#19334C'] as const;

  useEffect(() => {
    loadStores();
  }, []);

  const loadStores = async () => {
    try {
      console.log('🏪 [StoreScreen] Iniciando carregamento de lojas...');
      setLoading(true);

      const response = await api.getLojas();

      console.log(`📦 [StoreScreen] Resposta recebida:`, response);
      console.log(`📊 [StoreScreen] Total de lojas: ${response?.length || 0}`);

      if (response && response.length > 0) {
        // Log das coordenadas recebidas
        response.forEach((store: any, i: number) => {
          console.log(`  ${i + 1}. ${store.name}: ${store.coordinates?.lat || 0}, ${store.coordinates?.lng || 0}`);
        });

        setStores(response);
        console.log('✅ [StoreScreen] Lojas definidas no state');
      } else {
        console.warn('⚠️  [StoreScreen] Nenhuma loja recebida');
        setStores([]);
      }
    } catch (error: any) {
      logError('Carregar Lojas', error);
      setStores([]);
      // Mostrar Alert apenas em erros de rede/servidor críticos
      const errorMessage = getErrorMessage(error);
      if (!errorMessage.includes('não encontrad')) {
        Alert.alert('Erro', errorMessage);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
      console.log('🏁 [StoreScreen] Carregamento finalizado');
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadStores();
  };

  const handleStorePress = (store: Store) => {
    Alert.alert(
      store.name,
      `${store.address}\n${store.city}, ${store.state}\nCEP: ${store.cep || 'N/A'}`,
      [
        { text: 'Fechar', style: 'cancel' },
        { text: 'Ver no Mapa', onPress: () => openInMaps(store) }
      ]
    );
  };

  const handleAddStore = () => {
    setEditingStore(null);
    setFormData({
      name: '',
      cep: '',
      rua: '',
      numero: '',
      cidade: '',
      estado: '',
    });
    setShowModal(true);
  };

  const handleEditStore = (store: Store) => {
    setEditingStore(store);
    // Extrair número do endereço se possível
    const addressParts = store.address.split(',');
    const ruaPart = addressParts[0] || store.address;
    const numeroPart = addressParts[1]?.trim() || '';
    
    setFormData({
      name: store.name,
      cep: store.cep || '',
      rua: ruaPart,
      numero: numeroPart,
      cidade: store.city,
      estado: store.state,
    });
    setShowModal(true);
  };

  const handleDeleteStore = (store: Store) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir a loja "${store.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteLoja(store.id);
              Alert.alert('Sucesso', SUCCESS_MESSAGES.DELETE);
              loadStores();
            } catch (error: any) {
              logError('Excluir Loja', error);
              Alert.alert('Erro', getErrorMessage(error));
            }
          },
        },
      ]
    );
  };

  // ====================================================================
  // CORREÇÃO APLICADA AQUI
  // ====================================================================
  const handleSaveStore = async () => {
    // Validar campos obrigatórios usando helper
    const requiredFields = {
      name: formData.name,
      rua: formData.rua,
      cidade: formData.cidade,
      estado: formData.estado,
    };

    if (!validateRequiredFields(requiredFields)) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios.');
      return;
    }

    try {
      // Sanitizar dados do formulário usando helper
      const sanitized = sanitizeFormData(formData);

      const storeData = {
        name: sanitized.name,
        cep: sanitized.cep,
        rua: sanitized.rua,
        numero: sanitized.numero || null,
        cidade: sanitized.cidade,
        estado: sanitized.estado,
      };

      if (editingStore) {
        // Envia os dados via GraphQL (com wrapper 'input')
        await api.updateLoja(editingStore.id, { input: storeData });
        Alert.alert('Sucesso', SUCCESS_MESSAGES.UPDATE);
      } else {
        // Envia os dados via GraphQL (com wrapper 'input')
        await api.createLoja({ input: storeData });
        Alert.alert('Sucesso', SUCCESS_MESSAGES.CREATE);
      }

      setShowModal(false);
      loadStores();
    } catch (error: any) {
      logError('Salvar Loja', error);
      Alert.alert('Erro', getErrorMessage(error));
    }
  };
  // ====================================================================
  // FIM DA CORREÇÃO
  // ====================================================================

  const openInMaps = (store: Store) => {
    const { lat, lng } = store.coordinates;
    const url = `https://www.google.com/maps?q=${lat},${lng}`;

    Alert.alert(
      'Abrir no Mapa',
      `Deseja abrir ${store.name} no Google Maps?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Abrir',
          onPress: () => {
            Linking.openURL(url).catch(() => {
              Alert.alert('Erro', 'Não foi possível abrir o Google Maps');
            });
          }
        }
      ]
    );
  };

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <ScreenHeader
        icon="🏪"
        title="Nossas Lojas"
        total={stores.length}
        totalLabel={stores.length === 1 ? 'loja disponível' : 'lojas disponíveis'}
      />
    </View>
  );

  const renderStoreCard = ({ item }: { item: Store }) => (
    <View style={[styles.storeCard, isLight && styles.storeCardLight]}>
      <TouchableOpacity
        onPress={() => handleStorePress(item)}
        activeOpacity={0.8}
        style={styles.storeCardContent}
      >
        <View style={styles.storeInfo}>
          <Text style={[styles.storeName, isLight && styles.storeNameLight]}>
            {item.name}
          </Text>
          <Text style={[styles.storeAddress, isLight && styles.storeAddressLight]}>
            📍 {item.address}
          </Text>
          <Text style={[styles.storeCity, isLight && styles.storeCityLight]}>
            {item.city}, {item.state}
          </Text>
          {item.cep && (
            <Text style={[styles.storeCep, isLight && styles.storeCepLight]}>
              CEP: {item.cep}
            </Text>
          )}
        </View>

        {/* Minimapa Interativo */}
        <View style={[styles.miniMapContainer, isLight && styles.miniMapContainerLight]}>
          <MiniMap
            latitude={item.coordinates.lat}
            longitude={item.coordinates.lng}
            title={item.city}
            description={`${item.name} - ${item.address}`}
            height={150}
            zoom={15}
            interactive={false}
            showMarker={true}
            markerColor="red"
          />
        </View>

        <View style={styles.storeStatus}>
          <View style={[styles.statusDot, { backgroundColor: '#32CD32' }]} />
          <Text style={[styles.statusText, isLight && styles.statusTextLight]}>
            {item.status === 'ativa' ? 'Ativa' : 'Inativa'}
          </Text>
        </View>
      </TouchableOpacity>

      {/* Botões de Ação */}
      <View style={styles.storeActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.editButton]}
          onPress={() => handleEditStore(item)}
        >
          <Text style={styles.actionButtonText}>✏️ Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionButton, styles.deleteButton]}
          onPress={() => handleDeleteStore(item)}
        >
          <Text style={styles.actionButtonText}>🗑️ Excluir</Text>
        </TouchableOpacity>
      </View>
    </View>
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
            Carregando lojas...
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
        data={stores}
        renderItem={renderStoreCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isLight && styles.emptyTextLight]}>
              🏪 Nenhuma loja cadastrada
            </Text>
            <Text style={[styles.emptySubtext, isLight && styles.emptySubtextLight]}>
              Toque em "Nova Loja" para adicionar sua primeira loja
            </Text>
          </View>
        }
      />

      {/* Modal de Criar/Editar Loja */}
      <Modal
        visible={showModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                {editingStore ? 'Editar Loja' : 'Nova Loja'}
              </Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
              <View style={styles.form}>
                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    Nome da Loja *
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    value={formData.name}
                    onChangeText={(text) => setFormData({ ...formData, name: text })}
                    placeholder="Nome da loja"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    CEP
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    value={formData.cep}
                    onChangeText={(text) => setFormData({ ...formData, cep: text })}
                    placeholder="00000-000"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    keyboardType="numeric"
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    Rua *
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    value={formData.rua}
                    onChangeText={(text) => setFormData({ ...formData, rua: text })}
                    placeholder="Rua, Avenida, etc."
                    placeholderTextColor={isLight ? '#999' : '#666'}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    Número
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    value={formData.numero}
                    onChangeText={(text) => setFormData({ ...formData, numero: text })}
                    placeholder="Número"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                  />
                </View>

                <View style={styles.row}>
                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      Cidade *
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      value={formData.cidade}
                      onChangeText={(text) => setFormData({ ...formData, cidade: text })}
                      placeholder="Cidade"
                      placeholderTextColor={isLight ? '#999' : '#666'}
                    />
                  </View>

                  <View style={[styles.inputGroup, styles.halfWidth]}>
                    <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                      Estado *
                    </Text>
                    <TextInput
                      style={[styles.input, isLight && styles.inputLight]}
                      value={formData.estado}
                      onChangeText={(text) => setFormData({ ...formData, estado: text })}
                      placeholder="UF"
                      placeholderTextColor={isLight ? '#999' : '#666'}
                      maxLength={2}
                      autoCapitalize="characters"
                    />
                  </View>
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton]}
                onPress={handleSaveStore}
              >
                <Text style={styles.saveButtonText}>
                  {editingStore ? 'Atualizar' : 'Criar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Botão Flutuante de Adicionar */}
      <TouchableOpacity
        style={[styles.floatingButton, isLight && styles.floatingButtonLight]}
        onPress={() => {
          setEditingStore(null);
          setFormData({
            name: '',
            address: '',
            city: '',
            state: '',
            postal_code: '',
            phone: '',
            email: '',
          });
          setShowModal(true);
        }}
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
    paddingHorizontal: 15,
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },
  storeCard: {
    backgroundColor: 'rgba(25, 51, 76, 0.8)',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  storeCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    borderColor: '#ddd',
  },
  storeInfo: {
    marginBottom: 15,
  },
  storeName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  storeNameLight: {
    color: '#333',
  },
  storeAddress: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 4,
  },
  storeAddressLight: {
    color: '#666',
  },
  storeCity: {
    fontSize: 14,
    color: '#ccc',
    marginBottom: 4,
  },
  storeCityLight: {
    color: '#666',
  },
  storeCep: {
    fontSize: 12,
    color: '#999',
  },
  storeCepLight: {
    color: '#777',
  },
  miniMapContainer: {
    marginBottom: 15,
    borderRadius: 10,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  miniMapContainerLight: {
    shadowOpacity: 0.15,
    elevation: 3,
  },
  storeStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#ccc',
    fontWeight: '500',
  },
  statusTextLight: {
    color: '#666',
  },
  headerContainer: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  storeCardContent: {
    flex: 1,
  },
  storeActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  editButton: {
    backgroundColor: '#4A90E2',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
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
    width: width * 0.9,
    maxHeight: '85%',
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
    maxHeight: '70%',
  },
  form: {
    gap: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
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
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: 20,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 10,
    textAlign: 'center',
  },
  emptyTextLight: {
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
    textAlign: 'center',
  },
  emptySubtextLight: {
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
});
