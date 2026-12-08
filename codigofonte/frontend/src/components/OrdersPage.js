import React, { useEffect, useState } from 'react';
import { exportOrders, fetchOrders, createOrder, updateOrderStatus, deleteOrder } from '../services/graphql';
import { fetchProducts } from '../services/graphql';
import { fetchUsers } from '../services/graphql';
import './OrdersPage.css';

const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  
  // Estados para os totais dos cards
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalValue, setTotalValue] = useState(0);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [completedOrders, setCompletedOrders] = useState(0);
  
  // Formulário para criar/editar pedido
  const [formData, setFormData] = useState({
    user_id: '',
    store_id: '',
    status: 'pendente',
    products: [{ produto_id: '', quantidade: 1 }],
    enderecoEntrega: {
      rua: '',
      cidade: '',
      estado: '',
      cep: ''
    }
  });

  useEffect(() => {
    loadOrders();
    loadProducts();
    loadUsers();
    loadOrderStats(); // Carrega as estatísticas dos cards
  }, []);
  
  const loadProducts = async () => {
    try {
      const productsData = await fetchProducts();
      setProducts(productsData);
    } catch (err) {
      console.error('Erro ao carregar produtos:', err);
    }
  };
  
  const loadUsers = async () => {
    try {
      const usersData = await fetchUsers();
      setUsers(usersData.items || []);
    } catch (err) {
      console.error('Erro ao carregar usuários:', err);
    }
  };

  const loadOrders = async () => {
    try {
      setLoading(true);
      setError(null);
      const ordersData = await fetchOrders();
      // fetchOrders agora retorna { items, pagination }
      if (ordersData && ordersData.items) {
        setOrders(ordersData.items);
      } else if (Array.isArray(ordersData)) {
        // Fallback para compatibilidade com versão antiga
        setOrders(ordersData);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Erro ao carregar pedidos:', err);
      const errorMessage = err.message || 'Erro desconhecido';
      setError(`Erro ao carregar pedidos: ${errorMessage}. Verifique se o backend está rodando em http://localhost:8000`);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Função para carregar as estatísticas dos cards do backend
  const loadOrderStats = async () => {
    try {
      // Buscar total de pedidos
      const allOrdersResult = await fetchOrders(null, { page: 1, perPage: 1 });
      const total = allOrdersResult?.pagination?.total || 0;
      setTotalOrders(total);

      // Buscar total de valor (soma de todos os pedidos)
      // Para isso, precisamos buscar todos os pedidos ou fazer uma query agregada
      // Por enquanto, vamos buscar uma página grande para calcular
      const allOrdersForValue = await fetchOrders(null, { page: 1, perPage: 1000 });
      const ordersList = allOrdersForValue?.items || [];
      const totalVal = ordersList.reduce((sum, order) => sum + (order.totalAmount || 0), 0);
      setTotalValue(totalVal);

      // Buscar pedidos pendentes (usando o enum GraphQL)
      const pendingResult = await fetchOrders({ status: 'PENDENTE' }, { page: 1, perPage: 1 });
      const pendingTotal = pendingResult?.pagination?.total || 0;
      setPendingOrders(pendingTotal);

      // Buscar pedidos entregues (usando o enum GraphQL)
      const completedResult = await fetchOrders({ status: 'ENTREGUE' }, { page: 1, perPage: 1 });
      const completedTotal = completedResult?.pagination?.total || 0;
      setCompletedOrders(completedTotal);
    } catch (err) {
      console.error('Erro ao carregar estatísticas de pedidos:', err);
      // Em caso de erro, mantém os valores padrão (0)
    }
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch =
      order.numeroPedido.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.enderecoEntrega?.cidade || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.store?.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.store?.cidade || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = filterStatus === 'todos' || order.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'pendente': return '#f59e0b';
      case 'em_andamento': return '#3b82f6';
      case 'processando': return '#3b82f6'; // Compatibilidade
      case 'enviado': return '#8b5cf6';
      case 'entregue': return '#10b981';
      case 'cancelado': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status) => {
    switch (status.toLowerCase()) {
      case 'pendente': return 'Pendente';
      case 'em_andamento': return 'Em Andamento';
      case 'processando': return 'Processando'; // Compatibilidade
      case 'enviado': return 'Enviado';
      case 'entregue': return 'Entregue';
      case 'cancelado': return 'Cancelado';
      default: return status;
    }
  };

  // Os valores dos cards agora vêm dos estados carregados do backend
  // (totalOrders, totalValue, pendingOrders, completedOrders)

  const handleExportOrders = async () => {
    try {
      setExporting(true);
      await exportOrders();
    } catch (err) {
      setError('Erro ao exportar pedidos: ' + err.message);
    } finally {
      setExporting(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('enderecoEntrega.')) {
      const field = name.split('.')[1];
      setFormData(prev => ({
        ...prev,
        enderecoEntrega: {
          ...prev.enderecoEntrega,
          [field]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };
  
  const handleProductChange = (index, field, value) => {
    const newProducts = [...formData.products];
    newProducts[index] = { ...newProducts[index], [field]: value };
    setFormData(prev => ({ ...prev, products: newProducts }));
  };
  
  const addProduct = () => {
    setFormData(prev => ({
      ...prev,
      products: [...prev.products, { produto_id: '', quantidade: 1 }]
    }));
  };
  
  const removeProduct = (index) => {
    const newProducts = formData.products.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, products: newProducts }));
  };
  
  const resetForm = () => {
    setFormData({
      user_id: '',
      store_id: '',
      status: 'pendente',
      products: [{ produto_id: '', quantidade: 1 }],
      enderecoEntrega: {
        rua: '',
        cidade: '',
        estado: '',
        cep: ''
      }
    });
  };
  
  const handleCreateOrder = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      await createOrder(formData);
      setShowCreateModal(false);
      resetForm();
      loadOrders();
      loadOrderStats(); // Recarrega as estatísticas
    } catch (err) {
      console.error(err);
      setError('Erro ao criar pedido: ' + err.message);
    }
  };
  
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      setError(null);
      await updateOrderStatus(orderId, newStatus);
      loadOrders();
      loadOrderStats(); // Recarrega as estatísticas
      setShowEditModal(false);
      setEditingOrder(null);
    } catch (err) {
      console.error(err);
      setError('Erro ao atualizar status do pedido: ' + err.message);
    }
  };
  
  const handleDeleteOrder = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este pedido?')) {
      try {
        setError(null);
        await deleteOrder(id);
        loadOrders();
        loadOrderStats(); // Recarrega as estatísticas
      } catch (err) {
        setError('Erro ao excluir pedido: ' + err.message);
      }
    }
  };
  
  const openEditModal = (order) => {
    setEditingOrder(order);
    setFormData({
      user_id: order.userId || '',
      store_id: order.storeId || '',
      status: order.status || 'pendente',
      products: order.products?.map(p => ({
        produto_id: p.produto_id || p.id || '',
        quantidade: p.quantidade || 1
      })) || [{ produto_id: '', quantidade: 1 }],
      enderecoEntrega: order.enderecoEntrega || {
        rua: '',
        cidade: '',
        estado: '',
        cep: ''
      }
    });
    setShowEditModal(true);
  };

  return (
    <div className="orders-page">
      <div className="page-header">
        <h1 className="page-title">Pedidos</h1>
        <p className="page-subtitle">Gerencie todos os pedidos do sistema</p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>{totalOrders}</h3>
            <p>Total de Pedidos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-content">
            <h3>R$ {totalValue.toFixed(2)}</h3>
            <p>Valor Total</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⏳</div>
          <div className="stat-content">
            <h3>{pendingOrders}</h3>
            <p>Pendentes</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{completedOrders}</h3>
            <p>Entregues</p>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="orders-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por número, status, loja ou cidade..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-container">
          <label htmlFor="status-filter">Filtrar por Status:</label>
          <select
            id="status-filter"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="filter-select"
          >
            <option value="todos">Todos os Status</option>
            <option value="pendente">Pendentes</option>
            <option value="em_andamento">Em Andamento</option>
            <option value="enviado">Enviados</option>
            <option value="entregue">Entregues</option>
            <option value="cancelado">Cancelados</option>
          </select>
        </div>
        <div className="actions-container">
          <button 
            onClick={() => {
              resetForm();
              setError(null);
              setShowCreateModal(true);
            }} 
            className="create-button"
          >
            ➕ Novo Pedido
          </button>
          <button 
            onClick={handleExportOrders} 
            className="export-button"
            disabled={exporting}
          >
            {exporting ? '📊' : '📊'} Exportar
          </button>
          <button onClick={() => { loadOrders(); loadOrderStats(); }} className="reload-button" disabled={loading}>
            {loading ? '🔄' : '🔄'} Recarregar
          </button>
        </div>
      </div>

      {/* Debug Panel */}
      {showDebug && (
        <div className="debug-panel">
          <h3>🔧 Painel de Debug</h3>
          <div className="debug-info">
            <p><strong>Total de pedidos carregados:</strong> {orders.length}</p>
            <p><strong>Pedidos filtrados:</strong> {filteredOrders.length}</p>
            <p><strong>Status do filtro:</strong> {filterStatus}</p>
            <p><strong>Termo de busca:</strong> "{searchTerm}"</p>
            <p><strong>Última atualização:</strong> {new Date().toLocaleString('pt-BR')}</p>
          </div>
          <div className="debug-actions">
            <button 
              onClick={() => console.log('Orders:', orders)}
              className="debug-action-btn"
            >
              Log Orders
            </button>
            <button 
              onClick={() => window.open('http://localhost:8000/graphql', '_blank')}
              className="debug-action-btn"
            >
              GraphQL Playground
            </button>
            <button 
              onClick={() => window.open('http://localhost:8000/docs', '_blank')}
              className="debug-action-btn"
            >
              API Docs
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="error-message">
          <div className="error-icon">❌</div>
          <div className="error-content">
            <h3>Erro de Conexão</h3>
            <p>{error}</p>
            <p>Verifique se o backend está rodando em http://localhost:8000</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando pedidos...</p>
        </div>
      )}

      {!loading && !error && filteredOrders.length === 0 && (
        <div className="no-data-message">
          <div className="no-data-icon">📋</div>
          <div className="no-data-content">
            <h3>Nenhum pedido encontrado</h3>
            <p>Não há pedidos que correspondam aos filtros aplicados.</p>
            <p>Total de pedidos no sistema: {orders.length}</p>
          </div>
        </div>
      )}

      {!loading && !error && filteredOrders.length > 0 && (
        <div className="orders-container">
          <div className="orders-header">
            
          </div>

          <div className="orders-grid">
            {filteredOrders.map((order) => (
              <div key={order.id} className="order-card">
                <div className="order-header">
                  <div className="order-number">
                    <h3>{order.numeroPedido}</h3>
                    <p className="order-date">
                      {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                  <div 
                    className="order-status"
                    style={{ backgroundColor: getStatusColor(order.status) }}
                  >
                    {getStatusText(order.status)}
                  </div>
                </div>

                <div className="order-details">
                  <div className="detail-item">
                    <span className="detail-label">Valor Total:</span>
                    <span className="detail-value">R$ {order.totalAmount?.toFixed(2) || '0.00'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Produtos:</span>
                    <span className="detail-value">{order.products?.length || 0} itens</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Entrega:</span>
                    <span className="detail-value">
                      {order.enderecoEntrega?.cidade}, {order.enderecoEntrega?.estado}
                    </span>
                  </div>
                  {order.store && (
                    <div className="detail-item store-info">
                      <span className="detail-label">🏪 Loja:</span>
                      <span className="detail-value store-name">
                        {order.store.name}
                      </span>
                    </div>
                  )}
                </div>

                <div className="order-products">
                  <h4>Produtos:</h4>
                  <div className="products-list">
                    {order.products?.slice(0, 2).map((product, index) => (
                      <div key={index} className="product-item">
                        <span className="product-name">{product.produto}</span>
                        <span className="product-quantity">x{product.quantidade}</span>
                      </div>
                    ))}
                    {order.products?.length > 2 && (
                      <div className="more-products">
                        +{order.products.length - 2} produtos
                      </div>
                    )}
                  </div>
                </div>

                <div className="order-actions">
                  <button 
                    className="action-button primary"
                    onClick={() => setSelectedOrder(order)}
                  >
                    Ver Detalhes
                  </button>
                  <button 
                    className="action-button secondary"
                    onClick={() => openEditModal(order)}
                  >
                    Editar Status
                  </button>
                  <button 
                    className="action-button danger"
                    onClick={() => handleDeleteOrder(order.id)}
                  >
                    Excluir
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Detalhes do Pedido */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes do Pedido - {selectedOrder.numeroPedido}</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="order-details-modal">
                <div className="detail-section">
                  <h3>Informações do Pedido</h3>
                  <p><strong>Número:</strong> {selectedOrder.numeroPedido}</p>
                  <p><strong>Status:</strong> {getStatusText(selectedOrder.status)}</p>
                  <p><strong>Valor Total:</strong> R$ {selectedOrder.totalAmount?.toFixed(2) || '0.00'}</p>
                  <p><strong>Data de Criação:</strong> {new Date(selectedOrder.createdAt).toLocaleString('pt-BR')}</p>
                  <p><strong>Última Atualização:</strong> {new Date(selectedOrder.updatedAt).toLocaleString('pt-BR')}</p>
                </div>
                
                {selectedOrder.store && (
                  <div className="detail-section store-section">
                    <h3>🏪 Loja Responsável</h3>
                    <p><strong>Nome:</strong> {selectedOrder.store.name}</p>
                    <p><strong>Endereço:</strong> {selectedOrder.store.rua}, {selectedOrder.store.cidade} - {selectedOrder.store.estado}</p>
                    <p><strong>CEP:</strong> {selectedOrder.store.cep}</p>
                  </div>
                )}

                <div className="detail-section">
                  <h3>Endereço de Entrega</h3>
                  <p><strong>Rua:</strong> {selectedOrder.enderecoEntrega?.rua}</p>
                  <p><strong>Cidade:</strong> {selectedOrder.enderecoEntrega?.cidade}</p>
                  <p><strong>Estado:</strong> {selectedOrder.enderecoEntrega?.estado}</p>
                  <p><strong>CEP:</strong> {selectedOrder.enderecoEntrega?.cep}</p>
                </div>
                
                <div className="detail-section">
                  <h3>Produtos ({selectedOrder.products?.length || 0})</h3>
                  <div className="products-detail-list">
                    {selectedOrder.products?.map((product, index) => (
                      <div key={index} className="product-detail-item">
                        <div className="product-info">
                          <span className="product-name">{product.produto}</span>
                          <span className="product-price">R$ {product.preco?.toFixed(2) || '0.00'}</span>
                        </div>
                        <div className="product-quantity">
                          Quantidade: {product.quantidade}
                        </div>
                        <div className="product-total">
                          Total: R$ {((product.preco || 0) * product.quantidade).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="action-button secondary"
                onClick={() => setSelectedOrder(null)}
              >
                Fechar
              </button>
              <button 
                className="action-button primary"
                onClick={() => {
                  setSelectedOrder(null);
                  openEditModal(selectedOrder);
                }}
              >
                Editar Pedido
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Criar Pedido */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Pedido</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleCreateOrder} className="order-form">
                <div className="form-group">
                  <label htmlFor="user_id">Usuário *</label>
                  <select
                    id="user_id"
                    name="user_id"
                    value={formData.user_id}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  >
                    <option value="">Selecione um usuário</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </option>
                    ))}
                  </select>
                </div>
                
                <div className="form-group">
                  <label htmlFor="status">Status *</label>
                  <select
                    id="status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  >
                    <option value="pendente">Pendente</option>
                    <option value="em_andamento">Em Andamento</option>
                    <option value="enviado">Enviado</option>
                    <option value="entregue">Entregue</option>
                    <option value="cancelado">Cancelado</option>
                  </select>
                </div>
                
                <div className="form-group">
                  <label>Produtos *</label>
                  {formData.products.map((product, index) => (
                    <div key={index} className="product-row" style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                      <select
                        value={product.produto_id}
                        onChange={(e) => handleProductChange(index, 'produto_id', e.target.value)}
                        required
                        className="form-input"
                        style={{ flex: 2 }}
                      >
                        <option value="">Selecione um produto</option>
                        {products.map(prod => (
                          <option key={prod.id} value={prod.id}>
                            {prod.name} - R$ {prod.price?.toFixed(2)} (Estoque: {prod.stock})
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        min="1"
                        value={product.quantidade}
                        onChange={(e) => handleProductChange(index, 'quantidade', parseInt(e.target.value) || 1)}
                        required
                        className="form-input"
                        style={{ flex: 1 }}
                        placeholder="Qtd"
                      />
                      {formData.products.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeProduct(index)}
                          className="action-button danger"
                          style={{ padding: '0.5rem' }}
                        >
                          ×
                        </button>
                      )}
                    </div>
                  ))}
                  <button type="button" onClick={addProduct} className="action-button secondary" style={{ marginTop: '0.5rem' }}>
                    + Adicionar Produto
                  </button>
                </div>
                
                <div className="form-group">
                  <label htmlFor="rua">Rua *</label>
                  <input
                    type="text"
                    id="rua"
                    name="enderecoEntrega.rua"
                    value={formData.enderecoEntrega.rua}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                  />
                </div>
                
                <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div className="form-group">
                    <label htmlFor="cidade">Cidade *</label>
                    <input
                      type="text"
                      id="cidade"
                      name="enderecoEntrega.cidade"
                      value={formData.enderecoEntrega.cidade}
                      onChange={handleInputChange}
                      required
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="estado">Estado *</label>
                    <input
                      type="text"
                      id="estado"
                      name="enderecoEntrega.estado"
                      value={formData.enderecoEntrega.estado}
                      onChange={handleInputChange}
                      required
                      className="form-input"
                      maxLength="2"
                      placeholder="SP"
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label htmlFor="cep">CEP *</label>
                  <input
                    type="text"
                    id="cep"
                    name="enderecoEntrega.cep"
                    value={formData.enderecoEntrega.cep}
                    onChange={handleInputChange}
                    required
                    className="form-input"
                    placeholder="00000-000"
                  />
                </div>
                
                <div className="form-actions">
                  <button 
                    type="button"
                    className="action-button secondary"
                    onClick={() => setShowCreateModal(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="action-button primary">
                    Criar Pedido
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Editar Status do Pedido */}
      {showEditModal && editingOrder && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar Status - {editingOrder.numeroPedido}</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label htmlFor="edit-status">Status *</label>
                <select
                  id="edit-status"
                  value={formData.status}
                  onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value }))}
                  className="form-input"
                >
                  <option value="pendente">Pendente</option>
                  <option value="em_andamento">Em Andamento</option>
                  <option value="enviado">Enviado</option>
                  <option value="entregue">Entregue</option>
                  <option value="cancelado">Cancelado</option>
                </select>
              </div>
              
              <div className="form-actions">
                <button 
                  type="button"
                  className="action-button secondary"
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingOrder(null);
                  }}
                >
                  Cancelar
                </button>
                <button 
                  type="button"
                  className="action-button primary"
                  onClick={() => handleUpdateOrderStatus(editingOrder.id, formData.status)}
                >
                  Salvar Alterações
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;