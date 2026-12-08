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
import { useAuth } from '../context/AuthContext';
import * as api from '../services/api';
import ScreenHeader from '../components/ScreenHeader';
import { getErrorMessage, logError } from '../utils/errorHandler';
import { validateRequiredFields, sanitizeFormData, isValidNumber } from '../utils/validators';

interface Order {
  id: string;
  user_id: string | null;
  status: string;
  total: number;
  created_at: string | null;
  items: {
    product_name: string;
    quantity: number;
    price: number;
  }[];
}

const { width } = Dimensions.get('window');

export default function OrdersScreen() {
  const { isLight } = useTheme();
  const { user } = useAuth(); // Obter usuário logado
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    idUsuario: user?.id || '', // Usar ID do usuário logado
    status: 'pendente',
    itens: [] as Array<{ nomeProduto: string; quantidade: number; precoUnitario: number }>,
    enderecoEntrega: {
      rua: '',
      cidade: '',
      estado: '',
      cep: '',
    },
  });
  const [currentItem, setCurrentItem] = useState({
    nomeProduto: '',
    quantidade: '',
    precoUnitario: '',
  });

  const gradientColors = isLight
    ? ['#5A84AD', '#DADADA'] as const
    : ['#0F172A', '#19334C'] as const;

  useEffect(() => {
    loadOrders();
    loadProducts();
    loadUsers();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await api.getPedidos();
      if (response) {
        setOrders(response);
      }
    } catch (error) {
      console.error('Erro ao carregar pedidos:', error);
      Alert.alert('Erro', 'Não foi possível carregar a lista de pedidos.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    loadOrders();
  };

  const loadProducts = async () => {
    try {
      const response = await api.getProdutos();
      if (response) {
        setProducts(response);
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
    }
  };

  const loadUsers = async () => {
    try {
      const response = await api.getUsuarios();
      if (response) {
        setUsers(response);
      }
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const handleAddOrder = () => {
    setFormData({
      idUsuario: user?.id || '', // Sempre usar usuário logado
      status: 'pendente',
      itens: [],
      enderecoEntrega: {
        rua: '',
        cidade: '',
        estado: '',
        cep: '',
      },
    });
    setCurrentItem({
      nomeProduto: '',
      quantidade: '',
      precoUnitario: '',
    });
    setShowCreateModal(true);
  };

  const handleAddItem = () => {
    // Validação dos campos do item
    if (!currentItem.nomeProduto || !currentItem.quantidade || !currentItem.precoUnitario) {
      Alert.alert('Erro', 'Preencha todos os campos do item.');
      return;
    }

    // Validação de números
    if (!isValidNumber(currentItem.quantidade) || parseInt(currentItem.quantidade) <= 0) {
      Alert.alert('Erro', 'Quantidade deve ser um número válido maior que zero.');
      return;
    }

    if (!isValidNumber(currentItem.precoUnitario) || parseFloat(currentItem.precoUnitario) <= 0) {
      Alert.alert('Erro', 'Preço unitário deve ser um número válido maior que zero.');
      return;
    }

    const newItem = {
      nomeProduto: currentItem.nomeProduto.trim(),
      quantidade: parseInt(currentItem.quantidade),
      precoUnitario: parseFloat(currentItem.precoUnitario),
    };

    setFormData({
      ...formData,
      itens: [...formData.itens, newItem],
    });

    setCurrentItem({
      nomeProduto: '',
      quantidade: '',
      precoUnitario: '',
    });
  };

  const handleRemoveItem = (index: number) => {
    const newItens = formData.itens.filter((_, i) => i !== index);
    setFormData({ ...formData, itens: newItens });
  };

  const handleSaveOrder = async () => {
    // Validação de itens
    if (formData.itens.length === 0) {
      Alert.alert('Erro', 'Adicione pelo menos um item ao pedido.');
      return;
    }

    // Validação de endereço usando helper
    const requiredAddressFields = {
      rua: formData.enderecoEntrega.rua,
      cidade: formData.enderecoEntrega.cidade,
      estado: formData.enderecoEntrega.estado,
    };

    if (!validateRequiredFields(requiredAddressFields)) {
      Alert.alert('Erro', 'Preencha todos os campos obrigatórios do endereço de entrega.');
      return;
    }

    // Validação de UF (estado)
    if (formData.enderecoEntrega.estado.length !== 2) {
      Alert.alert('Erro', 'O estado deve ter 2 caracteres (UF).');
      return;
    }

    try {
      // Sanitizar dados do formulário
      const sanitizedData = {
        idUsuario: formData.idUsuario,
        status: formData.status,
        itens: formData.itens.map(item => ({
          nomeProduto: item.nomeProduto.trim(),
          quantidade: item.quantidade,
          precoUnitario: item.precoUnitario,
        })),
        enderecoEntrega: {
          rua: formData.enderecoEntrega.rua.trim(),
          cidade: formData.enderecoEntrega.cidade.trim(),
          estado: formData.enderecoEntrega.estado.trim().toUpperCase(),
          cep: formData.enderecoEntrega.cep.trim() || null,
        },
      };

      // Enviar para API - a validação final será feita pela API
      await api.createPedido(sanitizedData);
      Alert.alert('Sucesso', 'Pedido criado com sucesso!');
      setShowCreateModal(false);
      loadOrders();
    } catch (error: any) {
      // Usar helper de erro para capturar mensagens da API
      logError('Criar Pedido', error);
      const errorMessage = getErrorMessage(error);
      Alert.alert('Erro', errorMessage);
    }
  };

  const handleOrderPress = (order: Order) => {
    setSelectedOrder(order);
    setShowDetailsModal(true);
  };

  const handleDeleteOrder = (orderId: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza que deseja excluir este pedido? Esta ação não pode ser desfeita.',
      [
        {
          text: 'Cancelar',
          style: 'cancel'
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            try {
              await api.deletePedido(orderId);
              Alert.alert('Sucesso', 'Pedido excluído com sucesso!');
              setShowDetailsModal(false);
              loadOrders();
            } catch (error) {
              console.error('Erro ao excluir pedido:', error);
              Alert.alert('Erro', 'Não foi possível excluir o pedido.');
            }
          }
        }
      ]
    );
  };

  const handleEditOrder = (order: Order) => {
    Alert.alert(
      'Editar Status',
      'Escolha o novo status do pedido:',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Pendente',
          onPress: () => updateOrderStatus(order.id, 'pendente')
        },
        {
          text: 'Processando',
          onPress: () => updateOrderStatus(order.id, 'processando')
        },
        {
          text: 'Enviado',
          onPress: () => updateOrderStatus(order.id, 'enviado')
        },
        {
          text: 'Entregue',
          onPress: () => updateOrderStatus(order.id, 'entregue')
        },
        {
          text: 'Cancelado',
          onPress: () => updateOrderStatus(order.id, 'cancelado')
        }
      ]
    );
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.updatePedido(orderId, { status: newStatus });
      Alert.alert('Sucesso', 'Status do pedido atualizado com sucesso!');
      setShowDetailsModal(false);
      loadOrders();
    } catch (error: any) {
      logError('Atualizar Status do Pedido', error);
      const errorMessage = getErrorMessage(error);
      Alert.alert('Erro', errorMessage);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pendente':
        return '#FF9500';
      case 'processando':
        return '#007AFF';
      case 'enviado':
        return '#34C759';
      case 'entregue':
        return '#32CD32';
      case 'cancelado':
        return '#FF3B30';
      default:
        return '#8E8E93';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pendente':
        return '⏳';
      case 'processando':
        return '🔄';
      case 'enviado':
        return '📦';
      case 'entregue':
        return '✅';
      case 'cancelado':
        return '❌';
      default:
        return '📋';
    }
  };


  const renderDetailsModal = () => {
    if (!selectedOrder) return null;

    return (
      <Modal
        visible={showDetailsModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isLight && styles.modalContentLight]}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, isLight && styles.modalTitleLight]}>
                Detalhes do Pedido
              </Text>
              <TouchableOpacity
                onPress={() => setShowDetailsModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Modal Body */}
            <ScrollView 
              style={styles.modalBody} 
              contentContainerStyle={styles.modalBodyContent}
              showsVerticalScrollIndicator={true}
              nestedScrollEnabled={true}
            >
              {/* Order Info Card */}
              <View style={[styles.detailCard, isLight && styles.detailCardLight]}>
                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
                    Pedido:
                  </Text>
                  <Text style={[styles.infoValue, isLight && styles.infoValueLight]}>
                    #{selectedOrder.id.slice(-6)}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
                    Cliente:
                  </Text>
                  <Text 
                    style={[styles.infoValue, isLight && styles.infoValueLight]}
                    numberOfLines={2}
                    ellipsizeMode="middle"
                  >
                    {selectedOrder.user_id ? `ID: ${selectedOrder.user_id}` : 'Não informado'}
                  </Text>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
                    Status:
                  </Text>
                  <View style={[styles.statusBadgeSmall, { backgroundColor: getStatusColor(selectedOrder.status) }]}>
                    <Text style={styles.statusTextSmall}>
                      {getStatusIcon(selectedOrder.status)} {selectedOrder.status}
                    </Text>
                  </View>
                </View>

                <View style={styles.infoRow}>
                  <Text style={[styles.infoLabel, isLight && styles.infoLabelLight]}>
                    Data:
                  </Text>
                  <Text style={[styles.infoValue, isLight && styles.infoValueLight]}>
                    {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleDateString('pt-BR') : 'Não informada'}
                  </Text>
                </View>

                <View style={[styles.totalRowModal, isLight && styles.totalRowModalLight]}>
                  <Text style={[styles.totalLabelModal, isLight && styles.totalLabelModalLight]}>
                    Total:
                  </Text>
                  <Text style={[styles.totalValueModal, isLight && styles.totalValueModalLight]}>
                    R$ {selectedOrder.total.toFixed(2)}
                  </Text>
                </View>
              </View>

              {/* Items Card */}
              <View style={[styles.detailCard, isLight && styles.detailCardLight]}>
                <Text style={[styles.sectionTitle, isLight && styles.sectionTitleLight]}>
                  🛍️ Itens ({selectedOrder.items.length})
                </Text>

                {selectedOrder.items.map((item, index) => (
                  <View key={index} style={[styles.itemRow, isLight && styles.itemRowLight]}>
                    <View style={styles.itemInfo}>
                      <Text 
                        style={[styles.itemProductName, isLight && styles.itemProductNameLight]}
                        numberOfLines={2}
                      >
                        {item.product_name}
                      </Text>
                      <Text style={[styles.itemQuantity, isLight && styles.itemQuantityLight]}>
                        {item.quantity}x R$ {item.price.toFixed(2)}
                      </Text>
                    </View>
                    <Text style={[styles.itemTotal, isLight && styles.itemTotalLight]}>
                      R$ {(item.quantity * item.price).toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            {/* Modal Footer */}
            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={[styles.actionButton, styles.editButton]}
                onPress={() => handleEditOrder(selectedOrder)}
              >
                <Text style={styles.actionButtonText}>✏️ Editar Status</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteOrder(selectedOrder.id)}
              >
                <Text style={styles.actionButtonText}>🗑️ Excluir</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.closeFooter}>
              <TouchableOpacity
                style={[styles.closeModalButton, isLight && styles.closeModalButtonLight]}
                onPress={() => setShowDetailsModal(false)}
              >
                <Text style={[styles.closeModalButtonText, isLight && styles.closeModalButtonTextLight]}>
                  Fechar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  };

  const renderOrderCard = ({ item }: { item: Order }) => (
    <TouchableOpacity
      style={[styles.orderCard, isLight && styles.orderCardLight]}
      onPress={() => handleOrderPress(item)}
      activeOpacity={0.8}
    >
      {/* Header com ID e Status */}
      <View style={styles.orderHeader}>
        <View style={styles.orderInfo}>
          <View style={styles.orderIdContainer}>
            <Text style={styles.orderIdIcon}>📦</Text>
            <Text style={[styles.orderId, isLight && styles.orderIdLight]}>
              Pedido #{item.id.slice(-6)}
            </Text>
          </View>
          <View style={styles.orderDateContainer}>
            <Text style={styles.orderDateIcon}>📅</Text>
            <Text style={[styles.orderDate, isLight && styles.orderDateLight]}>
              {item.created_at ? new Date(item.created_at).toLocaleDateString('pt-BR') : 'Data não informada'}
            </Text>
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(item.status) }]}>
          <Text style={styles.statusIcon}>{getStatusIcon(item.status)}</Text>
          <Text style={styles.statusText}>
            {item.status}
          </Text>
        </View>
      </View>

      {/* Total destacado */}
      <View style={[styles.orderTotalCard, isLight && styles.orderTotalCardLight]}>
        <Text style={[styles.totalLabel, isLight && styles.totalLabelLight]}>
          Total do Pedido:
        </Text>
        <Text style={[styles.totalValue, isLight && styles.totalValueLight]}>
          R$ {item.total.toFixed(2)}
        </Text>
      </View>

      {/* Itens */}
      <View style={styles.orderItems}>
        <View style={styles.itemsHeader}>
          <Text style={styles.itemsIcon}>🛍️</Text>
          <Text style={[styles.itemsLabel, isLight && styles.itemsLabelLight]}>
            Itens ({item.items.length})
          </Text>
        </View>
        {item.items.slice(0, 2).map((item_product, index) => (
          <View key={index} style={[styles.orderItemRow, isLight && styles.orderItemRowLight]}>
            <View style={styles.orderItemLeft}>
              <Text style={styles.orderItemBullet}>•</Text>
              <Text style={[styles.itemText, isLight && styles.itemTextLight]} numberOfLines={1}>
                {item_product.product_name}
              </Text>
            </View>
            <Text style={[styles.orderItemQuantity, isLight && styles.orderItemQuantityLight]}>
              {item_product.quantity}x
            </Text>
          </View>
        ))}
        {item.items.length > 2 && (
          <Text style={[styles.moreItems, isLight && styles.moreItemsLight]}>
            +{item.items.length - 2} {item.items.length - 2 === 1 ? 'item' : 'itens'}...
          </Text>
        )}
      </View>

      {/* Footer com Cliente */}
      <View style={[styles.orderFooter, isLight && styles.orderFooterLight]}>
        <View style={styles.customerInfo}>
          <Text style={styles.customerIcon}>👤</Text>
          <View style={styles.customerTextContainer}>
            <Text style={[styles.customerLabel, isLight && styles.customerLabelLight]}>
              Cliente:
            </Text>
            <Text style={[styles.customerValue, isLight && styles.customerValueLight]} numberOfLines={1}>
              {item.user_id ? `ID: ${item.user_id.slice(-8)}` : 'Não informado'}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <LinearGradient colors={gradientColors} style={styles.container}>
        <StatusBar barStyle={isLight ? 'dark-content' : 'light-content'} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={isLight ? '#5A84AD' : '#60A5FA'} />
          <Text style={[styles.loadingText, isLight && styles.loadingTextLight]}>
            Carregando pedidos...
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
        <ScreenHeader
          icon="📦"
          title="Pedidos"
          total={orders.length}
          totalLabel={orders.length === 1 ? 'pedido registrado' : 'pedidos registrados'}
        />
      </View>

      {/* Conteúdo Rolável */}
      <FlatList
        data={orders}
        renderItem={renderOrderCard}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.ordersList}
        showsVerticalScrollIndicator={false}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isLight && styles.emptyTextLight]}>
              📦 Nenhum pedido encontrado
            </Text>
            <Text style={[styles.emptySubtext, isLight && styles.emptySubtextLight]}>
              Os pedidos aparecerão aqui quando forem criados
            </Text>
          </View>
        }
      />

      {/* Modal de Detalhes */}
      {renderDetailsModal()}

      {/* Modal de Criar Pedido */}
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
                Novo Pedido
              </Text>
              <TouchableOpacity
                onPress={() => setShowCreateModal(false)}
                style={styles.closeButton}
              >
                <Text style={styles.closeButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={true}>
              {/* Status */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Status *
                </Text>
                <View style={styles.statusButtons}>
                  {['pendente', 'processando', 'enviado', 'entregue'].map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusButton,
                        formData.status === status && styles.statusButtonSelected,
                      ]}
                      onPress={() => setFormData({ ...formData, status })}
                    >
                      <Text
                        style={[
                          styles.statusButtonText,
                          formData.status === status && styles.statusButtonTextSelected,
                        ]}
                      >
                        {status}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Adicionar Itens */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Itens do Pedido *
                </Text>

                {/* Formulário de Item */}
                <View style={[styles.itemForm, isLight && styles.itemFormLight]}>
                  <TextInput
                    style={[styles.input, isLight && styles.inputLight]}
                    placeholder="Nome do Produto"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    value={currentItem.nomeProduto}
                    onChangeText={(text) => setCurrentItem({ ...currentItem, nomeProduto: text })}
                  />
                  <View style={styles.itemFormRow}>
                    <TextInput
                      style={[styles.input, styles.inputHalf, isLight && styles.inputLight]}
                      placeholder="Quantidade"
                      placeholderTextColor={isLight ? '#999' : '#666'}
                      keyboardType="numeric"
                      value={currentItem.quantidade}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, quantidade: text })}
                    />
                    <TextInput
                      style={[styles.input, styles.inputHalf, isLight && styles.inputLight]}
                      placeholder="Preço Unitário"
                      placeholderTextColor={isLight ? '#999' : '#666'}
                      keyboardType="numeric"
                      value={currentItem.precoUnitario}
                      onChangeText={(text) => setCurrentItem({ ...currentItem, precoUnitario: text })}
                    />
                  </View>
                  <TouchableOpacity
                    style={[styles.addItemButton, isLight && styles.addItemButtonLight]}
                    onPress={handleAddItem}
                  >
                    <Text style={styles.addItemButtonText}>+ Adicionar Item</Text>
                  </TouchableOpacity>
                </View>

                {/* Lista de Itens */}
                {formData.itens.map((item, index) => (
                  <View key={index} style={[styles.itemCard, isLight && styles.itemCardLight]}>
                    <View style={styles.itemCardContent}>
                      <Text style={[styles.itemCardText, isLight && styles.itemCardTextLight]}>
                        {item.nomeProduto} - {item.quantidade}x R$ {item.precoUnitario.toFixed(2)}
                      </Text>
                      <Text style={[styles.itemCardTotal, isLight && styles.itemCardTotalLight]}>
                        Total: R$ {(item.quantidade * item.precoUnitario).toFixed(2)}
                      </Text>
                    </View>
                    <TouchableOpacity
                      style={styles.removeItemButton}
                      onPress={() => handleRemoveItem(index)}
                    >
                      <Text style={styles.removeItemButtonText}>✕</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {/* Endereço de Entrega */}
              <View style={styles.inputGroup}>
                <Text style={[styles.inputLabel, isLight && styles.inputLabelLight]}>
                  Endereço de Entrega *
                </Text>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="Rua"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  value={formData.enderecoEntrega.rua}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      enderecoEntrega: { ...formData.enderecoEntrega, rua: text },
                    })
                  }
                />
                <View style={styles.addressRow}>
                  <TextInput
                    style={[styles.input, styles.inputHalf, isLight && styles.inputLight]}
                    placeholder="Cidade"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    value={formData.enderecoEntrega.cidade}
                    onChangeText={(text) =>
                      setFormData({
                        ...formData,
                        enderecoEntrega: { ...formData.enderecoEntrega, cidade: text },
                      })
                    }
                  />
                  <TextInput
                    style={[styles.input, styles.inputHalf, isLight && styles.inputLight]}
                    placeholder="Estado (UF)"
                    placeholderTextColor={isLight ? '#999' : '#666'}
                    maxLength={2}
                    autoCapitalize="characters"
                    value={formData.enderecoEntrega.estado}
                    onChangeText={(text) =>
                      setFormData({
                        ...formData,
                        enderecoEntrega: { ...formData.enderecoEntrega, estado: text },
                      })
                    }
                  />
                </View>
                <TextInput
                  style={[styles.input, isLight && styles.inputLight]}
                  placeholder="CEP"
                  placeholderTextColor={isLight ? '#999' : '#666'}
                  keyboardType="numeric"
                  value={formData.enderecoEntrega.cep}
                  onChangeText={(text) =>
                    setFormData({
                      ...formData,
                      enderecoEntrega: { ...formData.enderecoEntrega, cep: text },
                    })
                  }
                />
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton, isLight && styles.cancelButtonLight]}
                onPress={() => setShowCreateModal(false)}
                activeOpacity={0.7}
              >
                <Text style={[styles.cancelButtonText, isLight && styles.cancelButtonTextLight]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.saveButton, isLight && styles.saveButtonLight]}
                onPress={handleSaveOrder}
                activeOpacity={0.8}
              >
                <Text style={styles.saveButtonText}>Criar Pedido</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Botão Flutuante de Adicionar */}
      <TouchableOpacity
        style={[styles.floatingButton, isLight && styles.floatingButtonLight]}
        onPress={handleAddOrder}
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
  ordersList: {
    paddingHorizontal: 20,
    paddingBottom: 100, // Espaço para barra de navegação inferior
  },
  orderCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  orderCardLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 14,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.1)',
  },
  orderInfo: {
    flex: 1,
  },
  orderIdContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 6,
  },
  orderIdIcon: {
    fontSize: 18,
  },
  orderId: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
  },
  orderIdLight: {
    color: '#5A84AD',
  },
  orderDateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  orderDateIcon: {
    fontSize: 14,
  },
  orderDate: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  orderDateLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginLeft: 12,
    gap: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  statusIcon: {
    fontSize: 14,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
    textTransform: 'capitalize',
  },
  orderTotalCard: {
    backgroundColor: 'rgba(52, 199, 89, 0.15)',
    borderRadius: 12,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(52, 199, 89, 0.3)',
  },
  orderTotalCardLight: {
    backgroundColor: 'rgba(46, 139, 87, 0.1)',
    borderColor: 'rgba(46, 139, 87, 0.3)',
  },
  totalLabel: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  totalLabelLight: {
    color: '#333',
  },
  totalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#32CD32',
  },
  totalValueLight: {
    color: '#2E8B57',
  },
  orderItems: {
    marginBottom: 12,
  },
  itemsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  itemsIcon: {
    fontSize: 16,
  },
  itemsLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
  },
  itemsLabelLight: {
    color: 'rgba(90, 132, 173, 0.9)',
  },
  orderItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 4,
    marginBottom: 4,
  },
  orderItemRowLight: {
    backgroundColor: 'transparent',
  },
  orderItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 8,
  },
  orderItemBullet: {
    fontSize: 16,
    color: '#60A5FA',
    fontWeight: 'bold',
  },
  itemText: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    flex: 1,
  },
  itemTextLight: {
    color: 'rgba(90, 132, 173, 0.9)',
  },
  orderItemQuantity: {
    fontSize: 13,
    color: '#60A5FA',
    fontWeight: '600',
    backgroundColor: 'rgba(96, 165, 250, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  orderItemQuantityLight: {
    color: '#5A84AD',
    backgroundColor: 'rgba(90, 132, 173, 0.15)',
  },
  moreItems: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontStyle: 'italic',
  },
  moreItemsLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  orderFooter: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingTop: 12,
    marginTop: 8,
  },
  orderFooterLight: {
    borderTopColor: 'rgba(90, 132, 173, 0.1)',
  },
  customerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  customerIcon: {
    fontSize: 16,
  },
  customerTextContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customerLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
  },
  customerLabelLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  customerValue: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '600',
    flex: 1,
  },
  customerValueLight: {
    color: 'rgba(90, 132, 173, 0.9)',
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
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: 'rgba(15, 23, 42, 0.98)',
    borderRadius: 20,
    width: width * 0.95,
    height: '85%',
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 10,
    flexDirection: 'column',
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
    flexShrink: 0,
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
    flex: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexGrow: 1,
  },
  modalBodyContent: {
    paddingBottom: 20,
    flexGrow: 1,
  },
  detailCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  detailCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.08)',
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
  },
  sectionTitleLight: {
    color: '#5A84AD',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    minHeight: 40,
  },
  infoLabel: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.7)',
  },
  infoLabelLight: {
    color: 'rgba(90, 132, 173, 0.7)',
  },
  infoValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '600',
    flex: 1,
    flexWrap: 'wrap',
    textAlign: 'right',
  },
  infoValueLight: {
    color: '#5A84AD',
  },
  statusBadgeSmall: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusTextSmall: {
    color: '#fff',
    fontSize: 11,
    fontWeight: 'bold',
  },
  totalRowModal: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 2,
    borderTopColor: 'rgba(255, 255, 255, 0.15)',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalRowModalLight: {
    borderTopColor: 'rgba(90, 132, 173, 0.3)',
  },
  totalLabelModal: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  totalLabelModalLight: {
    color: '#5A84AD',
  },
  totalValueModal: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#32CD32',
  },
  totalValueModalLight: {
    color: '#2E8B57',
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
    minHeight: 60,
  },
  itemRowLight: {
    borderBottomColor: 'rgba(90, 132, 173, 0.1)',
  },
  itemInfo: {
    flex: 1,
    marginRight: 12,
  },
  itemProductName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
    flexWrap: 'wrap',
    flexShrink: 1,
  },
  itemProductNameLight: {
    color: '#5A84AD',
  },
  itemQuantity: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.6)',
  },
  itemQuantityLight: {
    color: 'rgba(90, 132, 173, 0.6)',
  },
  itemTotal: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#32CD32',
  },
  itemTotalLight: {
    color: '#2E8B57',
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 24,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    flexShrink: 0,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 12,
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
  closeFooter: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  closeModalButton: {
    backgroundColor: '#5A84AD',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  closeModalButtonLight: {
    backgroundColor: '#5A84AD',
  },
  closeModalButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  closeModalButtonTextLight: {
    color: '#fff',
  },
  // Estilos do Modal de Criar Pedido
  inputGroup: {
    marginBottom: 20,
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
    marginBottom: 12,
  },
  inputLight: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: '#5A84AD',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  inputHalf: {
    flex: 1,
    marginHorizontal: 4,
  },
  pickerContainer: {
    maxHeight: 150,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  pickerOption: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  pickerOptionSelected: {
    backgroundColor: 'rgba(74, 144, 226, 0.3)',
  },
  pickerOptionLight: {
    borderBottomColor: 'rgba(90, 132, 173, 0.1)',
  },
  pickerOptionText: {
    fontSize: 14,
    color: '#fff',
  },
  pickerOptionTextSelected: {
    fontWeight: 'bold',
    color: '#60A5FA',
  },
  pickerOptionTextLight: {
    color: '#333',
  },
  statusButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  statusButtonSelected: {
    backgroundColor: '#4A90E2',
    borderColor: '#4A90E2',
  },
  statusButtonText: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  statusButtonTextSelected: {
    fontWeight: 'bold',
  },
  itemForm: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  itemFormLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.05)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  itemFormRow: {
    flexDirection: 'row',
    gap: 8,
  },
  addItemButton: {
    backgroundColor: '#32CD32',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  addItemButtonLight: {
    backgroundColor: '#2E8B57',
  },
  addItemButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  itemCard: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
  },
  itemCardLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.05)',
    borderColor: 'rgba(90, 132, 173, 0.2)',
  },
  itemCardContent: {
    flex: 1,
  },
  itemCardText: {
    fontSize: 14,
    color: '#fff',
    marginBottom: 4,
  },
  itemCardTextLight: {
    color: '#333',
  },
  itemCardTotal: {
    fontSize: 12,
    color: '#32CD32',
    fontWeight: 'bold',
  },
  itemCardTotalLight: {
    color: '#2E8B57',
  },
  removeItemButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FF3B30',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  removeItemButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  addressRow: {
    flexDirection: 'row',
    gap: 8,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  cancelButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  cancelButtonLight: {
    backgroundColor: 'rgba(90, 132, 173, 0.1)',
    borderColor: 'rgba(90, 132, 173, 0.3)',
  },
  cancelButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonTextLight: {
    color: '#5A84AD',
  },
  saveButton: {
    backgroundColor: '#32CD32',
    borderWidth: 0,
  },
  saveButtonLight: {
    backgroundColor: '#2E8B57',
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});