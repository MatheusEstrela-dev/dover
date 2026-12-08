import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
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

interface StockItem {
  product_id: string;
  product_name: string;
  quantity: number;
  category: string;
  status: string;
}

const { width } = Dimensions.get('window');

export default function StockScreen() {
  const { isLight } = useTheme();
  const [stockItems, setStockItems] = useState<StockItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract' | 'set'>('add');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
  });

  const gradientColors = isLight
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  useEffect(() => {
    loadStock();
  }, []);

  const loadStock = async () => {
    try {
      setLoading(true);
      const response = await api.getEstoque();
      if (response) {
        setStockItems(response);
      }
    } catch (error) {
      console.error('Erro ao carregar estoque:', error);
      Alert.alert('Erro', 'Não foi possível carregar o estoque.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadStock();
  };

  const handleAdjustStock = (item: StockItem) => {
    setSelectedItem(item);
    setAdjustmentQuantity('');
    setAdjustmentType('add');
    setShowModal(true);
  };

  const handleSaveAdjustment = async () => {
    if (!selectedItem || !adjustmentQuantity) {
      Alert.alert('Erro', 'Preencha a quantidade.');
      return;
    }

    try {
      const quantity = parseInt(adjustmentQuantity);
      if (isNaN(quantity)) {
        Alert.alert('Erro', 'Quantidade inválida.');
        return;
      }

      // Se o tipo for 'set', usamos updateStock para definir diretamente
      if (adjustmentType === 'set') {
        await api.updateStock(selectedItem.product_id, { quantity });
      } else {
        // Se for 'add' ou 'subtract', usamos adjustStock
        const adjustmentData = {
          product_id: selectedItem.product_id,
          quantity,
          operation: adjustmentType,
        };
        await api.adjustStock(adjustmentData);
      }

      Alert.alert('Sucesso', 'Estoque ajustado com sucesso!');
      setShowModal(false);
      loadStock();
    } catch (error: any) {
      console.error('Erro ao ajustar estoque:', error);
      Alert.alert('Erro', `Não foi possível ajustar o estoque: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const handleAddProduct = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
    });
    setShowCreateModal(true);
  };

  const handleSaveProduct = async () => {
    if (!formData.name.trim() || !formData.price || !formData.stock) {
      Alert.alert('Erro', 'Preencha nome, preço e estoque.');
      return;
    }

    try {
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null,
        price: parseFloat(formData.price),
        category: formData.category.trim() || 'Geral',
        stock: parseInt(formData.stock),
      };

      if (isNaN(productData.price) || isNaN(productData.stock)) {
        Alert.alert('Erro', 'Preço e Estoque devem ser números válidos.');
        return;
      }

      await api.createProduct(productData);
      Alert.alert('Sucesso', 'Produto criado com sucesso!');
      setShowCreateModal(false);
      loadStock();
    } catch (error: any) {
      console.error('Erro ao criar produto:', error);
      Alert.alert('Erro', `Não foi possível criar o produto: ${error.message || 'Erro desconhecido'}`);
    }
  };

  const handleSetStock = (item: StockItem) => {
    // Usar o modal para definir estoque
    setSelectedItem(item);
    setAdjustmentQuantity(item.quantity.toString());
    setAdjustmentType('set');
    setShowModal(true);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'baixo':
        return '#FF3B30';
      case 'normal':
        return '#32CD32';
      default:
        return '#8E8E93';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'baixo':
        return '⚠️';
      case 'normal':
        return '✅';
      default:
        return '📦';
    }
  };

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      'eletrônicos': '#FF6B35',
      'roupas': '#4A90E2',
      'casa': '#32CD32',
      'livros': '#9B59B6',
      'esportes': '#FF9500',
      'beleza': '#E91E63',
      'alimentação': '#8BC34A',
      'outros': '#607D8B',
    };
    return colors[category.toLowerCase()] || '#607D8B';
  };

  const renderHeader = () => (
    <ScreenHeader
      icon="📊"
      title="Estoque"
      total={stockItems.length}
      totalLabel={stockItems.length === 1 ? 'item controlado' : 'itens controlados'}
    />
  );

  const renderStockCard = ({ item }: { item: StockItem }) => (
    <View style={[styles.stockCard, isLight && styles.stockCardLight]}>
      <View style={styles.stockHeader}>
        <View style={styles.stockInfo}>
          <Text style={[styles.productName, isLight && styles.productNameLight]}>
            {item.product_name}
          </Text>
          <Text style={[styles.productCategory, isLight && styles.productCategoryLight]}>
            {item.category || 'Outros'}
          </Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusText}>
            {getStatusIcon(item.status)} {item.status.toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={styles.stockDetails}>
        <View style={styles.quantitySection}>
          <Text style={[styles.quantityLabel, isLight && styles.quantityLabelLight]}>
            Quantidade:
          </Text>
          <Text style={[styles.quantityValue, isLight && styles.quantityValueLight]}>
            {item.quantity} unidades
          </Text>
        </View>

        <View style={styles.categorySection}>
          <Text style={[styles.categoryLabel, isLight && styles.categoryLabelLight]}>
            Categoria:
          </Text>
          <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
            <Text style={styles.categoryText}>
              {item.category || 'Outros'}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.stockActions}>
        <TouchableOpacity
          style={[styles.actionButton, styles.adjustButton]}
          onPress={() => handleAdjustStock(item)}
        >
          <Text style={styles.actionButtonText}>📊 Ajustar</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, styles.setButton]}
          onPress={() => handleSetStock(item)}
        >
          <Text style={styles.actionButtonText}>🎯 Definir</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderModal = () => (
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
              Ajustar Estoque
            </Text>
            <TouchableOpacity
              onPress={() => setShowModal(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Text style={[styles.productName, isLight && styles.productNameLight]}>
              {selectedItem?.product_name}
            </Text>
            <Text style={[styles.currentStock, isLight && styles.currentStockLight]}>
              Estoque atual: {selectedItem?.quantity} unidades
            </Text>

            <View style={styles.adjustmentType}>
              <Text style={[styles.adjustmentLabel, isLight && styles.adjustmentLabelLight]}>
                Tipo de Ajuste:
              </Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    adjustmentType === 'add' && styles.typeButtonActive
                  ]}
                  onPress={() => setAdjustmentType('add')}
                >
                  <Text style={[
                    styles.typeButtonText,
                    adjustmentType === 'add' && styles.typeButtonTextActive
                  ]}>
                    ➕ Adicionar
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    adjustmentType === 'subtract' && styles.typeButtonActive
                  ]}
                  onPress={() => setAdjustmentType('subtract')}
                >
                  <Text style={[
                    styles.typeButtonText,
                    adjustmentType === 'subtract' && styles.typeButtonTextActive
                  ]}>
                    ➖ Subtrair
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.typeButton,
                    adjustmentType === 'set' && styles.typeButtonActive
                  ]}
                  onPress={() => {
                    setAdjustmentType('set');
                    // Preencher com a quantidade atual quando selecionar "Definir"
                    if (selectedItem) {
                      setAdjustmentQuantity(selectedItem.quantity.toString());
                    }
                  }}
                >
                  <Text style={[
                    styles.typeButtonText,
                    adjustmentType === 'set' && styles.typeButtonTextActive
                  ]}>
                    🎯 Definir
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.quantityInput}>
              <Text style={[styles.quantityLabel, isLight && styles.quantityLabelLight]}>
                {adjustmentType === 'set' ? 'Nova Quantidade:' : 'Quantidade a Ajustar:'}
              </Text>
              <TextInput
                style={[styles.input, isLight && styles.inputLight]}
                value={adjustmentQuantity}
                onChangeText={setAdjustmentQuantity}
                placeholder="Digite a quantidade"
                placeholderTextColor={isLight ? '#999' : '#666'}
                keyboardType="numeric"
              />
            </View>
          </View>

          <View style={styles.modalActions}>
            <TouchableOpacity
              style={[styles.modalButton, styles.cancelButton]}
              onPress={() => setShowModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleSaveAdjustment}
            >
              <Text style={styles.saveButtonText}>Ajustar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  if (loading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isLight ? '#5A84AD' : '#60A5FA'} />
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            Carregando estoque...
          </Text>
        </View>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={gradientColors} style={styles.container}>
      <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />

      {/* Header Fixo */}
      <View style={[styles.fixedHeader, isLight && styles.fixedHeaderLight]}>
        {renderHeader()}
      </View>

      {/* Conteúdo Rolável */}
      <FlatList
        data={stockItems}
        renderItem={renderStockCard}
        keyExtractor={(item) => item.product_id}
        contentContainerStyle={styles.stockList}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isLight && styles.emptyTextLight]}>
              📦 Nenhum item em estoque
            </Text>
            <Text style={[styles.emptySubtext, isLight && styles.emptySubtextLight]}>
              Os itens de estoque aparecerão aqui quando forem cadastrados
            </Text>
          </View>
        }
      />

      {renderModal()}

      {/* Modal de Criar Produto */}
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
                Novo Produto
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
                  Nome do Produto *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="Nome do produto"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  value={formData.name}
                  onChangeText={(text) => setFormData({ ...formData, name: text })}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Descrição
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="Descrição do produto"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  multiline
                  numberOfLines={3}
                  value={formData.description}
                  onChangeText={(text) => setFormData({ ...formData, description: text })}
                />
              </View>

              <View style={styles.inputRow}>
                <View style={styles.inputGroupHalf}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    Preço *
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    placeholder="0.00"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    keyboardType="numeric"
                    value={formData.price}
                    onChangeText={(text) => setFormData({ ...formData, price: text })}
                  />
                </View>

                <View style={styles.inputGroupHalf}>
                  <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                    Estoque *
                  </Text>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    placeholder="0"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    keyboardType="numeric"
                    value={formData.stock}
                    onChangeText={(text) => setFormData({ ...formData, stock: text })}
                  />
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Categoria
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="Categoria (ex: Eletrônicos)"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  value={formData.category}
                  onChangeText={(text) => setFormData({ ...formData, category: text })}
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
                onPress={handleSaveProduct}
              >
                <Text style={styles.saveButtonText}>Criar Produto</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Botão Flutuante de Adicionar */}
      <TouchableOpacity
        style={[styles.floatingButton, isLight && styles.floatingButtonLight]}
        onPress={handleAddProduct}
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
    marginTop: 16,
    fontSize: 16,
    color: '#fff',
    fontWeight: '500',
  },
  loadingTextLight: {
    color: '#5A84AD',
  },
  fixedHeader: {
    paddingTop: 50,
    zIndex: 10,
  },
  fixedHeaderLight: {
    backgroundColor: 'transparent',
  },
  stockList: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },
  stockCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  stockCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  stockHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  stockInfo: {
    flex: 1,
    marginRight: 12,
  },
  productName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  productNameLight: {
    color: '#5A84AD',
  },
  productCategory: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  productCategoryLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stockDetails: {
    marginBottom: 16,
  },
  quantitySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  quantityLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  quantityLabelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  quantityValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#32CD32',
  },
  quantityValueLight: {
    color: '#2E8B57',
  },
  categorySection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  categoryLabelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stockActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  adjustButton: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  setButton: {
    backgroundColor: 'rgba(255, 149, 0, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 20,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyTextLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  emptySubtext: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.6)',
    textAlign: 'center',
  },
  emptySubtextLight: {
    color: 'rgba(90, 132, 173, 0.6)',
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
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderRadius: 20,
    padding: 20,
    width: width * 0.9,
    maxHeight: '80%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalContentLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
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
    fontSize: 16,
    fontWeight: 'bold',
  },
  modalBody: {
    marginBottom: 20,
  },
  currentStock: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 20,
  },
  currentStockLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  adjustmentType: {
    marginBottom: 20,
  },
  adjustmentLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  adjustmentLabelLight: {
    color: '#5A84AD',
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#32CD32',
    borderColor: '#32CD32',
  },
  typeButtonText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  typeButtonTextActive: {
    color: '#fff',
  },
  quantityInput: {
    marginBottom: 20,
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
    marginTop: 8,
  },
  inputLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: '#5A84AD',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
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
  inputGroup: {
    marginBottom: 16,
  },
  inputGroupHalf: {
    flex: 1,
    marginHorizontal: 4,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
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
});
