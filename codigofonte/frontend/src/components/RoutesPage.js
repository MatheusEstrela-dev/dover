import React, { useEffect, useState } from 'react';
import { exportRoutes, fetchOrders } from '../services/graphql';
import './RoutesPage.css';

const RoutesPage = () => {
  const [orders, setOrders] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedRoute, setSelectedRoute] = useState(null);
  const [filterStatus, setFilterStatus] = useState('todos');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    loadOrdersAndGenerateRoutes();
  }, []);

  const loadOrdersAndGenerateRoutes = async () => {
    try {
      setLoading(true);
      setError(null);
      const ordersResult = await fetchOrders();
      
      // fetchOrders agora retorna { items, pagination }
      const ordersArray = ordersResult?.items || (Array.isArray(ordersResult) ? ordersResult : []);
      setOrders(ordersArray);
      
      // Gerar rotas baseadas nos endereços de entrega
      const generatedRoutes = generateRoutes(ordersArray);
      setRoutes(generatedRoutes);
    } catch (err) {
      console.error('Erro ao carregar pedidos:', err);
      setError('Erro ao carregar pedidos. Verifique a conexão com a API.');
      setOrders([]);
      setRoutes([]);
    } finally {
      setLoading(false);
    }
  };

  const generateRoutes = (ordersData) => {
    // Agrupar pedidos por cidade/região
    const cityGroups = {};
    
    ordersData.forEach(order => {
      if (order.enderecoEntrega) {
        const city = order.enderecoEntrega.cidade;
        const state = order.enderecoEntrega.estado;
        const key = `${city}-${state}`;
        
        if (!cityGroups[key]) {
          cityGroups[key] = {
            id: key,
            cidade: city,
            estado: state,
            pedidos: [],
            totalPedidos: 0,
            valorTotal: 0,
            status: 'planejada'
          };
        }
        
        cityGroups[key].pedidos.push(order);
        cityGroups[key].totalPedidos++;
        cityGroups[key].valorTotal += order.totalAmount || 0;
      }
    });

    // Converter para array e ordenar por valor total
    return Object.values(cityGroups).sort((a, b) => b.valorTotal - a.valorTotal);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'planejada': return '#3b82f6';
      case 'em_andamento': return '#f59e0b';
      case 'concluida': return '#10b981';
      case 'cancelada': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'planejada': return 'Planejada';
      case 'em_andamento': return 'Em Andamento';
      case 'concluida': return 'Concluída';
      case 'cancelada': return 'Cancelada';
      default: return 'Desconhecido';
    }
  };

  const filteredRoutes = routes.filter(route => {
    if (filterStatus === 'todos') return true;
    return route.status === filterStatus;
  });

  const totalRoutes = routes.length;
  const totalOrders = orders.length;
  const totalValue = routes.reduce((sum, route) => sum + route.valorTotal, 0);

  const handleExportRoutes = async () => {
    try {
      setExporting(true);
      await exportRoutes();
    } catch (err) {
      setError('Erro ao exportar rotas: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="routes-page">
      <div className="page-header">
        <h1 className="page-title">Rotas de Entrega</h1>
        <p className="page-subtitle">Gerencie as rotas de entrega e otimize a logística</p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">🗺️</div>
          <div className="stat-content">
            <h3>{totalRoutes}</h3>
            <p>Rotas Planejadas</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <div className="stat-content">
            <h3>{totalOrders}</h3>
            <p>Pedidos</p>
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
          <div className="stat-icon">🚚</div>
          <div className="stat-content">
            <h3>{routes.filter(r => r.status === 'em_andamento').length}</h3>
            <p>Em Andamento</p>
          </div>
        </div>
      </div>

          {/* Controles */}
          <div className="routes-controls">
            <div className="filter-container">
              <label htmlFor="status-filter">Filtrar por Status:</label>
              <select
                id="status-filter"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="filter-select"
              >
                <option value="todos">Todas as Rotas</option>
                <option value="planejada">Planejadas</option>
                <option value="em_andamento">Em Andamento</option>
                <option value="concluida">Concluídas</option>
                <option value="cancelada">Canceladas</option>
              </select>
            </div>
            <div className="actions-container">
              <button 
                onClick={handleExportRoutes} 
                className="export-button"
                disabled={exporting}
              >
                {exporting ? '📊' : '📊'} Exportar
              </button>
              <button onClick={loadOrdersAndGenerateRoutes} className="reload-button" disabled={loading}>
                {loading ? '🔄' : '🔄'} Atualizar Rotas
              </button>
            </div>
          </div>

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
          <p>Carregando rotas...</p>
        </div>
      )}

      {!loading && !error && filteredRoutes.length === 0 && (
        <div className="no-data-message">
          <div className="no-data-icon">🗺️</div>
          <div className="no-data-content">
            <h3>Nenhuma rota encontrada</h3>
            <p>Não há pedidos para gerar rotas.</p>
            <p>Verifique se existem pedidos cadastrados no sistema.</p>
          </div>
        </div>
      )}

      {!loading && !error && filteredRoutes.length > 0 && (
        <div className="routes-container">
          <div className="routes-grid">
            {filteredRoutes.map((route) => (
              <div key={route.id} className="route-card">
                <div className="route-header">
                  <div className="route-location">
                    <h3 className="route-city">{route.cidade}</h3>
                    <p className="route-state">{route.estado}</p>
                  </div>
                  <div 
                    className="route-status"
                    style={{ backgroundColor: getStatusColor(route.status) }}
                  >
                    {getStatusText(route.status)}
                  </div>
                </div>

                <div className="route-stats">
                  <div className="route-stat">
                    <span className="stat-label">Pedidos:</span>
                    <span className="stat-value">{route.totalPedidos}</span>
                  </div>
                  <div className="route-stat">
                    <span className="stat-label">Valor:</span>
                    <span className="stat-value">R$ {route.valorTotal.toFixed(2)}</span>
                  </div>
                </div>

                <div className="route-orders">
                  <h4>Pedidos nesta rota:</h4>
                  <div className="orders-list">
                    {route.pedidos.slice(0, 3).map((pedido) => (
                      <div key={pedido.id} className="order-item">
                        <span className="order-number">{pedido.numeroPedido}</span>
                        <span className="order-value">R$ {pedido.totalAmount?.toFixed(2) || '0.00'}</span>
                      </div>
                    ))}
                    {route.pedidos.length > 3 && (
                      <div className="more-orders">
                        +{route.pedidos.length - 3} pedidos
                      </div>
                    )}
                  </div>
                </div>

                <div className="route-actions">
                  <button 
                    className="action-button primary"
                    onClick={() => setSelectedRoute(route)}
                  >
                    Ver Detalhes
                  </button>
                  <button className="action-button secondary">
                    Iniciar Rota
                  </button>
                  <button className="action-button danger">
                    Cancelar
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de Detalhes da Rota */}
      {selectedRoute && (
        <div className="modal-overlay" onClick={() => setSelectedRoute(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes da Rota - {selectedRoute.cidade}/{selectedRoute.estado}</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedRoute(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="route-details">
                <div className="detail-section">
                  <h3>Informações da Rota</h3>
                  <p><strong>Cidade:</strong> {selectedRoute.cidade}</p>
                  <p><strong>Estado:</strong> {selectedRoute.estado}</p>
                  <p><strong>Total de Pedidos:</strong> {selectedRoute.totalPedidos}</p>
                  <p><strong>Valor Total:</strong> R$ {selectedRoute.valorTotal.toFixed(2)}</p>
                  <p><strong>Status:</strong> {getStatusText(selectedRoute.status)}</p>
                </div>
                
                <div className="detail-section">
                  <h3>Lista de Pedidos</h3>
                  <div className="orders-detail-list">
                    {selectedRoute.pedidos.map((pedido) => (
                      <div key={pedido.id} className="order-detail-item">
                        <div className="order-info">
                          <span className="order-number">{pedido.numeroPedido}</span>
                          <span className="order-status">{pedido.status}</span>
                        </div>
                        <div className="order-address">
                          <p>{pedido.enderecoEntrega?.rua}</p>
                          <p>{pedido.enderecoEntrega?.cidade} - {pedido.enderecoEntrega?.estado}</p>
                          <p>CEP: {pedido.enderecoEntrega?.cep}</p>
                        </div>
                        <div className="order-value">
                          R$ {pedido.totalAmount?.toFixed(2) || '0.00'}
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
                onClick={() => setSelectedRoute(null)}
              >
                Fechar
              </button>
              <button className="action-button primary">
                Iniciar Entrega
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RoutesPage;