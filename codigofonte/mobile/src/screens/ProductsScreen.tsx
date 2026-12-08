import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    FlatList,
    Modal,
    StatusBar,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
    Platform // Importar Platform para Alert.prompt
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import * as api from '../services/api';
import ScreenHeader from '../components/ScreenHeader';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  created_at: string | null;
}

const { width } = Dimensions.get('window');

export default function ProductsScreen() {
  const { isLight } = useTheme();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
  });
  const [showStockModal, setShowStockModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [adjustmentType, setAdjustmentType] = useState<'add' | 'subtract' | 'set'>('add');
  const [adjustmentQuantity, setAdjustmentQuantity] = useState('');

  const gradientColors = isLight
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await api.getProdutos(); // <- Chamada à API
      if (response) {
        setProducts(response);
      }
    } catch (error: any) {
      console.error('Erro ao carregar produtos:', error);
      Alert.alert('Erro', `Não foi possível carregar a lista de produtos: ${error.message}`);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadProducts();
  };

  const handleAddProduct = () => {
    setEditingProduct(null);
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: '',
    });
    setShowModal(true);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString(),
    });
    setShowModal(true);
  };

  const handleDeleteProduct = (product: Product) => {
    Alert.alert(
      'Confirmar Exclusão',
      `Tem certeza que deseja excluir o produto "${product.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deleteProduct(product.id); // <- Chamada à API
              Alert.alert('Sucesso', 'Produto excluído com sucesso!');
              loadProducts();
            } catch (error: any) {
              Alert.alert('Erro', `Não foi possível excluir o produto: ${error.message}`);
            }
          },
        },
      ]
    );
  };

  const handleSaveProduct = async () => {
    if (!formData.name.trim() || !formData.price || !formData.stock) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios.');
      return;
    }

    try {
      const productData = {
        name: formData.name.trim(),
        description: formData.description.trim() || null, // Envia null se vazio
        price: parseFloat(formData.price),
        category: formData.category.trim() || 'Geral', // Categoria padrão
        stock: parseInt(formData.stock),
      };

      if (isNaN(productData.price) || isNaN(productData.stock)) {
           Alert.alert('Erro', 'Preço e Estoque devem ser números válidos.');
           return;
      }

      if (editingProduct) {
        // Envia os dados direto para a API REST (sem wrapper 'input')
        await api.updateProduct(editingProduct.id, productData);
        Alert.alert('Sucesso', 'Produto atualizado com sucesso!');
      } else {
        // Envia os dados direto para a API REST (sem wrapper 'input')
        await api.createProduct(productData);
        Alert.alert('Sucesso', 'Produto criado com sucesso!');
      }

      setShowModal(false);
      loadProducts();
    } catch (error: any) {
       console.error('Erro ao salvar produto:', error);
      Alert.alert('Erro', `Não foi possível salvar o produto: ${error.message}`);
    }
  };

  const handleAdjustStock = (product: Product) => {
    setSelectedProduct(product);
    setAdjustmentQuantity('');
    setAdjustmentType('add');
    setShowStockModal(true);
  };

  const handleSaveStockAdjustment = async () => {
    if (!selectedProduct || !adjustmentQuantity) {
      Alert.alert('Erro', 'Preencha a quantidade.');
      return;
    }

    try {
      const quantity = parseInt(adjustmentQuantity);
      if (isNaN(quantity)) {
           Alert.alert('Erro', 'Quantidade inválida.');
           return;
      }
      
      const adjustmentData = {
        product_id: selectedProduct.id,
        quantity: quantity,
        operation: adjustmentType,
      };
      
      // Se o tipo for 'set', usamos a API REST 'updateProduct'
      if (adjustmentType === 'set') {
          const stockData = {
              name: selectedProduct.name,
              description: selectedProduct.description,
              price: selectedProduct.price,
              category: selectedProduct.category,
              stock: quantity // A nova quantidade
          };
          await api.updateProduct(selectedProduct.id, stockData);
      } else {
          // Se for 'add' ou 'subtract', usamos a API REST 'adjustStock'
          await api.adjustStock(adjustmentData);
      }

      Alert.alert('Sucesso', 'Estoque ajustado com sucesso!');
      setShowStockModal(false);
      loadProducts();
    } catch (error: any) {
      Alert.alert('Erro', `Não foi possível ajustar o estoque: ${error.message}`);
    }
  };

  const handleSetStock = (product: Product) => {
    // Alert.prompt é 'iOS only'.
     if (Platform.OS === 'ios') {
        Alert.prompt(
          'Definir Estoque',
          `Definir quantidade para ${product.name}:`,
          [
            { text: 'Cancelar', style: 'cancel' },
            {
              text: 'Definir',
              onPress: async (quantityStr) => {
                if (!quantityStr || isNaN(parseInt(quantityStr))) {
                  Alert.alert('Erro', 'Quantidade inválida.');
                  return;
                }
                const quantity = parseInt(quantityStr);
                try {
                  // Reutiliza a lógica de 'updateProduct' via API REST
                  const stockData = {
                      name: product.name,
                      description: product.description,
                      price: product.price,
                      category: product.category,
                      stock: quantity // A nova quantidade
                  };
                  await api.updateProduct(product.id, stockData);
                  Alert.alert('Sucesso', 'Estoque definido com sucesso!');
                  loadProducts();
                } catch (error: any) {
                  Alert.alert('Erro', `Não foi possível definir o estoque: ${error.message}`);
                }
              },
            },
          ],
          'plain-text',
          product.stock.toString(),
          'numeric'
        );
     } else {
         // Fallback para Android (abre o modal de ajuste)
         setSelectedProduct(product);
         setAdjustmentQuantity(product.stock.toString());
         setAdjustmentType('set');
         setShowStockModal(true);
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
    // Garante que a categoria seja uma string antes de .toLowerCase()
    const categoryKey = (category || 'outros').toLowerCase();
    return colors[categoryKey] || '#607D8B';
  };

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { status: 'Sem estoque', color: '#FF3B30' };
    if (stock < 10) return { status: 'Baixo estoque', color: '#FF9500' };
    return { status: 'Em estoque', color: '#32CD32' };
  };


  const renderHeader = () => (
    <ScreenHeader
      icon="🏷️"
      title="Produtos"
      total={products.length}
      totalLabel={products.length === 1 ? 'produto disponível' : 'produtos disponíveis'}
    />
  );

  const renderProductCard = ({ item }: { item: Product }) => {
    const stockStatus = getStockStatus(item.stock);
    
    return (
      <View style={[styles.productCard, isLight && styles.productCardLight]}>
        <View style={styles.productHeader}>
          <View style={styles.productInfo}>
            <Text style={[styles.productName, isLight && styles.productNameLight]}>
              {item.name}
            </Text>
            <Text style={[styles.productDescription, isLight && styles.productDescriptionLight]} numberOfLines={2}>
              {item.description || 'Sem descrição'}
            </Text>
          </View>
        </View>

        <View style={styles.productDetails}>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, isLight && styles.detailLabelLight]}>
              Preço:
            </Text>
            <Text style={[styles.detailValue, isLight && styles.detailValueLight]}>
              R$ {item.price ? item.price.toFixed(2) : '0.00'}
            </Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, isLight && styles.detailLabelLight]}>
              Categoria:
            </Text>
            <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(item.category) }]}>
              <Text style={styles.categoryText}>
                {item.category || 'Outros'}
              </Text>
            </View>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, isLight && styles.detailLabelLight]}>
              Estoque:
            </Text>
            <View style={[styles.stockBadge, { backgroundColor: stockStatus.color }]}>
              <Text style={styles.stockText}>
                {item.stock} - {stockStatus.status}
              </Text>
            </View>
          </View>
        </View>

        <View style={styles.stockActions}>
          <TouchableOpacity
            style={[styles.stockActionButton, styles.adjustStockButton]}
            onPress={() => handleAdjustStock(item)}
          >
            <Text style={styles.stockActionButtonText}>📊 Ajustar Estoque</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.stockActionButton, styles.setStockButton]}
            onPress={() => handleSetStock(item)}
          >
            <Text style={styles.stockActionButtonText}>🎯 Definir Estoque</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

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
              {editingProduct ? 'Editar Produto' : 'Novo Produto'}
            </Text>
            <TouchableOpacity
              onPress={() => setShowModal(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                Nome *
              </Text>
              <TextInput
                style={[styles.input, isLight && styles.inputLight]}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="Nome do produto"
                placeholderTextColor={isLight ? '#999' : '#666'}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                Descrição
              </Text>
              <TextInput
                style={[styles.input, isLight && styles.inputLight, {height: 80, textAlignVertical: 'top'}]}
                value={formData.description}
                onChangeText={(text) => setFormData({ ...formData, description: text })}
                placeholder="Descrição do produto"
                placeholderTextColor={isLight ? '#999' : '#666'}
                multiline
                numberOfLines={3}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Preço *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  value={formData.price}
                  onChangeText={(text) => setFormData({ ...formData, price: text })}
                  placeholder="0.00"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="numeric"
                />
              </View>

              <View style={[styles.inputGroup, styles.halfWidth]}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Estoque *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  value={formData.stock}
                  onChangeText={(text) => setFormData({ ...formData, stock: text })}
                  placeholder="0"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                Categoria
              </Text>
              <TextInput
                style={[styles.input, isLight && styles.inputLight]}
                value={formData.category}
                onChangeText={(text) => setFormData({ ...formData, category: text })}
                placeholder="Categoria do produto"
                placeholderTextColor={isLight ? '#999' : '#666'}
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
              onPress={handleSaveProduct}
            >
              <Text style={styles.saveButtonText}>
                {editingProduct ? 'Atualizar' : 'Criar'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderStockModal = () => (
    <Modal
      visible={showStockModal}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setShowStockModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
          <View style={styles.modalHeader}>
            <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
              Ajustar Estoque
            </Text>
            <TouchableOpacity
              onPress={() => setShowStockModal(false)}
              style={styles.closeButton}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.modalBody}>
            <Text style={[styles.productName, isLight && styles.productNameLight]}>
              {selectedProduct?.name}
            </Text>
            <Text style={[styles.currentStock, isLight && styles.currentStockLight]}>
              Estoque atual: {selectedProduct?.stock} unidades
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
                    // Preencher com o estoque atual quando selecionar "Definir"
                    if (selectedProduct) {
                      setAdjustmentQuantity(selectedProduct.stock.toString());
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
              onPress={() => setShowStockModal(false)}
            >
              <Text style={styles.cancelButtonText}>Cancelar</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modalButton, styles.saveButton]}
              onPress={handleSaveStockAdjustment}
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
            Carregando produtos...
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
      
      {/* Botão Flutuante para Adicionar Produto */}
       <TouchableOpacity
         style={styles.fab}
         onPress={handleAddProduct}
       >
         <Text style={styles.fabText}>+</Text>
       </TouchableOpacity>

      {/* Conteúdo Rolável */}
      <FlatList
        data={products}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.productsList}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isLight && styles.emptyTextLight]}>
              🏷️ Nenhum produto encontrado
            </Text>
            <Text style={[styles.emptySubtext, isLight && styles.emptySubtextLight]}>
              Arraste para baixo para atualizar
            </Text>
          </View>
        }
      />

      {renderModal()}
      {renderStockModal()}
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
    paddingTop: (StatusBar.currentHeight || 0) + 10, // Altura da status bar + padding
    zIndex: 10,
    // O fundo vem do LinearGradient
  },
  fixedHeaderLight: {
    backgroundColor: 'transparent',
  },
  productsList: {
    paddingHorizontal: 20,
    paddingTop: 20, // Padding para o conteúdo começar abaixo do header
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },
  productCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  productCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  productHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  productInfo: {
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
  productDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    lineHeight: 20,
  },
  productDescriptionLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  productDetails: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detailLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
    fontWeight: '500',
  },
  detailLabelLight: {
    color: 'rgba(90, 132, 173, 0.8)',
  },
  detailValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: 'bold',
  },
  detailValueLight: {
    color: '#5A84AD',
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
  stockBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  stockText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  stockActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
  },
  stockActionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
  },
  adjustStockButton: {
    backgroundColor: 'rgba(52, 199, 89, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  setStockButton: {
    backgroundColor: 'rgba(255, 149, 0, 0.2)',
    borderWidth: 1,
    borderColor: 'rgba(255, 149, 0, 0.3)',
  },
  stockActionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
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
  form: {
    // gap: 16, // 'gap' não é bem suportado em todos os RN. Usar margin.
  },
  inputGroup: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  halfWidth: {
    width: '48%', // Usa porcentagem para dividir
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
  // Estilos do modal de estoque
  modalBody: {
     paddingVertical: 10,
  },
  currentStock: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
    marginBottom: 20,
    textAlign: 'center',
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
  quantityLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  quantityLabelLight: {
    color: '#5A84AD',
  },
  // Botão Flutuante (FAB)
  fab: {
      position: 'absolute',
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: '#60A5FA', // Azul
      justifyContent: 'center',
      alignItems: 'center',
      bottom: 30,
      right: 30,
      zIndex: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4,
      elevation: 8,
  },
  fabText: {
      fontSize: 30,
      color: 'white',
      lineHeight: 30, // Ajuste para centralizar o '+'
      paddingBottom: 2, // Ajuste fino
  },
});