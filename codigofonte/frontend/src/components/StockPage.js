import React, { useEffect, useState } from 'react';
import { createProduct, deleteProduct, exportProducts, fetchProducts, updateProduct } from '../services/graphql';
import './StockPage.css';

const StockPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('todos');
  const [filterStock, setFilterStock] = useState('todos');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [exporting, setExporting] = useState(false);

  // --- Estados de Paginação ---
  const [paginationInfo, setPaginationInfo] = useState({
    page: 1,
    perPage: 10,
    total: 0,
    totalPages: 1,
    hasNext: false,
    hasPrev: false
  });
  const [currentPage, setCurrentPage] = useState(1);

  // Formulário para criar/editar produto
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: ''
  });

  useEffect(() => {
    // Carrega os produtos sempre que a 'currentPage' mudar
    loadProducts(currentPage);
  }, [currentPage]); // Dependência da página atual

  const loadProducts = async (page) => {
    try {
      setLoading(true);
      setError(null);
      
      // Prepara os argumentos de paginação
      const paginationInput = { page: page, per_page: 10 };
      
      // Chama fetchProducts com paginação
      const result = await fetchProducts(null, paginationInput);
      
      if (result && result.items) {
        setProducts(result.items); // Define os produtos da página atual
        setPaginationInfo(result.pagination); // Salva as informações de paginação
      } else {
        // Fallback para estrutura antiga (compatibilidade)
        const productsArray = Array.isArray(result) ? result : [];
        setProducts(productsArray);
        setPaginationInfo({
          page: 1,
          perPage: productsArray.length,
          total: productsArray.length,
          totalPages: 1,
          hasNext: false,
          hasPrev: false
        });
      }
    } catch (err) {
      console.error('Erro ao carregar produtos:', err);
      setError('Erro ao carregar produtos. Verifique a conexão com a API.');
      setProducts([]); // Garante que products seja sempre um array
      setPaginationInfo({
        page: 1,
        perPage: 10,
        total: 0,
        totalPages: 1,
        hasNext: false,
        hasPrev: false
      });
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = filterCategory === 'todos' || product.category === filterCategory;
    
    const matchesStock = (() => {
      switch (filterStock) {
        case 'baixo': return product.stock < 10;
        case 'medio': return product.stock >= 10 && product.stock < 50;
        case 'alto': return product.stock >= 50;
        default: return true;
      }
    })();
    
    return matchesSearch && matchesCategory && matchesStock;
  });

  const getStockStatus = (stock) => {
    if (stock === 0) return { status: 'esgotado', color: '#ef4444', text: 'Esgotado' };
    if (stock < 10) return { status: 'baixo', color: '#f59e0b', text: 'Baixo' };
    if (stock < 50) return { status: 'medio', color: '#3b82f6', text: 'Médio' };
    return { status: 'alto', color: '#10b981', text: 'Alto' };
  };

  const getCategories = () => {
    const categories = [...new Set(products.map(p => p.category))];
    return categories.sort();
  };

  // --- Funções de Paginação ---
  const goToNextPage = () => {
    if (paginationInfo.hasNext) {
      setCurrentPage(currentPage + 1);
    }
  };

  const goToPrevPage = () => {
    if (paginationInfo.hasPrev) {
      setCurrentPage(currentPage - 1);
    }
  };
  
  // Cálculo para "Mostrando X-Y de Z"
  const itemsFrom = paginationInfo.total === 0 ? 0 : (paginationInfo.page - 1) * paginationInfo.perPage + 1;
  const itemsTo = paginationInfo.hasNext ? paginationInfo.page * paginationInfo.perPage : paginationInfo.total;

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        stock: parseInt(formData.stock)
      };
      
      await createProduct(productData);
      setShowCreateModal(false);
      resetForm();
      loadProducts(currentPage); // Recarrega a página atual
    } catch (err) {
      setError('Erro ao criar produto: ' + err.message);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        stock: parseInt(formData.stock)
      };
      
      await updateProduct(editingProduct.id, productData);
      setShowEditModal(false);
      setEditingProduct(null);
      resetForm();
      loadProducts(currentPage); // Recarrega a página atual
    } catch (err) {
      setError('Erro ao atualizar produto: ' + err.message);
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      try {
        await deleteProduct(productId);
        // Se o item deletado for o último da página, volta uma página
        if (products.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
        } else {
          loadProducts(currentPage); // Recarrega a página atual
        }
      } catch (err) {
        setError('Erro ao excluir produto: ' + err.message);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      category: '',
      stock: ''
    });
  };

  const handleExportProducts = async () => {
    try {
      setExporting(true);
      await exportProducts();
    } catch (err) {
      setError('Erro ao exportar produtos: ' + err.message);
    } finally {
      setExporting(false);
    }
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description || '',
      price: product.price.toString(),
      category: product.category,
      stock: product.stock.toString()
    });
    setShowEditModal(true);
  };

  // KPI (Total de Produtos) agora usa o total real do banco de dados
  const totalProducts = paginationInfo.total || products.length;
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0); // (Nota: isto é o estoque da PÁGINA ATUAL)
  const totalValue = products.reduce((sum, product) => sum + (product.price * product.stock), 0);
  const lowStockProducts = products.filter(p => p.stock < 10 && p.stock > 0).length;
  const outOfStockProducts = products.filter(p => p.stock === 0).length;

  return (
    <div className="stock-page">
      <div className="page-header">
        <h1 className="page-title">Controle de Estoque</h1>
        <p className="page-subtitle">Gerencie produtos, estoque e categorias</p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">🏪</div>
          <div className="stat-content">
            <h3>{totalProducts}</h3>
            <p>Total de Produtos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{totalStock}</h3>
            <p>Unidades em Estoque</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>{lowStockProducts}</h3>
            <p>Estoque Baixo</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>{outOfStockProducts}</h3>
            <p>Esgotados</p>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="stock-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por nome ou descrição..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
        <div className="filter-container">
          <label htmlFor="category-filter">Categoria:</label>
          <select
            id="category-filter"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="filter-select"
          >
            <option value="todos">Todas as Categorias</option>
            {getCategories().map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
        <div className="filter-container">
          <label htmlFor="stock-filter">Estoque:</label>
          <select
            id="stock-filter"
            value={filterStock}
            onChange={(e) => setFilterStock(e.target.value)}
            className="filter-select"
          >
            <option value="todos">Todos</option>
            <option value="alto">Alto (50+)</option>
            <option value="medio">Médio (10-49)</option>
            <option value="baixo">Baixo (1-9)</option>
            <option value="esgotado">Esgotado (0)</option>
          </select>
        </div>
        <div className="actions-container">
          <button 
            onClick={handleExportProducts} 
            className="export-button"
            disabled={exporting}
          >
            {exporting ? '📊' : '📊'} Exportar
          </button>
          <button onClick={() => loadProducts(currentPage)} className="reload-button" disabled={loading}>
            {loading ? '🔄' : '🔄'} Recarregar
          </button>
       
        </div>
      </div>

      {/* Debug Panel */}
      {showDebug && (
        <div className="debug-panel">
          <h3>🔧 Painel de Debug</h3>
          <div className="debug-info">
            <p><strong>Total de produtos carregados:</strong> {products.length}</p>
            <p><strong>Produtos filtrados:</strong> {filteredProducts.length}</p>
            <p><strong>Categoria filtro:</strong> {filterCategory}</p>
            <p><strong>Estoque filtro:</strong> {filterStock}</p>
            <p><strong>Termo de busca:</strong> "{searchTerm}"</p>
            <p><strong>Última atualização:</strong> {new Date().toLocaleString('pt-BR')}</p>
          </div>
          <div className="debug-actions">
            <button 
              onClick={() => console.log('Products:', products)}
              className="debug-action-btn"
            >
              Log Products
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
            <h3>Erro</h3>
            <p>{error}</p>
            <button onClick={() => setError(null)} className="error-close">×</button>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando produtos...</p>
        </div>
      )}

      {!loading && !error && filteredProducts.length === 0 && (
        <div className="no-data-message">
          <div className="no-data-icon">🏪</div>
          <div className="no-data-content">
            <h3>Nenhum produto encontrado</h3>
            <p>Não há produtos que correspondam aos filtros aplicados.</p>
            <p>Total de produtos no sistema: {products.length}</p>
          </div>
        </div>
      )}

      {!loading && !error && filteredProducts.length > 0 && (
        <div className="products-container">
          <div className="products-header">
            
          </div>

          <div className="products-grid">
            {filteredProducts.map((product) => {
              const stockStatus = getStockStatus(product.stock);
              return (
                <div key={product.id} className="product-card">
                  <div className="product-header">
                    <div className="product-info">
                      <h3 className="product-name">{product.name}</h3>
                      <p className="product-category">{product.category}</p>
                    </div>
                    <div 
                      className="stock-status"
                      style={{ backgroundColor: stockStatus.color }}
                    >
                      {stockStatus.text}
                    </div>
                  </div>

                  <div className="product-details">
                    <div className="detail-item">
                      <span className="detail-label">Preço:</span>
                      <span className="detail-value">R$ {product.price.toFixed(2)}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Estoque:</span>
                      <span className="detail-value">{product.stock} unidades</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-label">Valor Total:</span>
                      <span className="detail-value">R$ {(product.price * product.stock).toFixed(2)}</span>
                    </div>
                  </div>

                  {product.description && (
                    <div className="product-description">
                      <p>{product.description}</p>
                    </div>
                  )}

                  <div className="product-actions">
                    <button 
                      className="action-button primary"
                      onClick={() => setSelectedProduct(product)}
                    >
                      Ver Detalhes
                    </button>
                    <button 
                      className="action-button secondary"
                      onClick={() => openEditModal(product)}
                    >
                      Editar
                    </button>
                    <button 
                      className="action-button danger"
                      onClick={() => handleDeleteProduct(product.id)}
                    >
                      Excluir
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Controles de Paginação */}
          {paginationInfo.total > paginationInfo.perPage && (
            <div className="pagination-controls">
              <button 
                onClick={goToPrevPage} 
                disabled={!paginationInfo.hasPrev || loading}
                className="pagination-button"
              >
                ⬅️ Anterior
              </button>
              <span>
                Página {paginationInfo.page} de {paginationInfo.totalPages} (Mostrando {itemsFrom}-{itemsTo} de {paginationInfo.total})
              </span>
              <button 
                onClick={goToNextPage} 
                disabled={!paginationInfo.hasNext || loading}
                className="pagination-button"
              >
                Próxima ➡️
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modal de Detalhes do Produto */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes do Produto</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="product-details-modal">
                <div className="detail-section">
                  <h3>Informações Básicas</h3>
                  <p><strong>Nome:</strong> {selectedProduct.name}</p>
                  <p><strong>Categoria:</strong> {selectedProduct.category}</p>
                  <p><strong>Preço:</strong> R$ {selectedProduct.price.toFixed(2)}</p>
                  <p><strong>Estoque:</strong> {selectedProduct.stock} unidades</p>
                  <p><strong>Valor Total:</strong> R$ {(selectedProduct.price * selectedProduct.stock).toFixed(2)}</p>
                </div>
                
                {selectedProduct.description && (
                  <div className="detail-section">
                    <h3>Descrição</h3>
                    <p>{selectedProduct.description}</p>
                  </div>
                )}
                
                <div className="detail-section">
                  <h3>Informações do Sistema</h3>
                  <p><strong>ID:</strong> {selectedProduct.id}</p>
                  <p><strong>Criado em:</strong> {new Date(selectedProduct.createdAt).toLocaleString('pt-BR')}</p>
                  <p><strong>Atualizado em:</strong> {new Date(selectedProduct.updatedAt).toLocaleString('pt-BR')}</p>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button 
                className="action-button secondary"
                onClick={() => setSelectedProduct(null)}
              >
                Fechar
              </button>
              <button 
                className="action-button primary"
                onClick={() => {
                  setSelectedProduct(null);
                  openEditModal(selectedProduct);
                }}
              >
                Editar Produto
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Criar Produto */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Criar Novo Produto</h2>
              <button 
                className="modal-close"
                onClick={() => setShowCreateModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleCreateProduct} className="product-form">
                <div className="form-group">
                  <label htmlFor="name">Nome do Produto *</label>
                  <input
                    type="text"
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="description">Descrição</label>
                  <textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="form-textarea"
                    rows="3"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="price">Preço *</label>
                    <input
                      type="number"
                      id="price"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="stock">Estoque *</label>
                    <input
                      type="number"
                      id="stock"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      required
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="category">Categoria *</label>
                  <input
                    type="text"
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                    className="form-input"
                    placeholder="Ex: Higiene, Alimentação, Brinquedos"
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
                    Criar Produto
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Editar Produto */}
      {showEditModal && editingProduct && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar Produto</h2>
              <button 
                className="modal-close"
                onClick={() => setShowEditModal(false)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleUpdateProduct} className="product-form">
                <div className="form-group">
                  <label htmlFor="edit-name">Nome do Produto *</label>
                  <input
                    type="text"
                    id="edit-name"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-group">
                  <label htmlFor="edit-description">Descrição</label>
                  <textarea
                    id="edit-description"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    className="form-textarea"
                    rows="3"
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="edit-price">Preço *</label>
                    <input
                      type="number"
                      id="edit-price"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: e.target.value})}
                      required
                      className="form-input"
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-stock">Estoque *</label>
                    <input
                      type="number"
                      id="edit-stock"
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: e.target.value})}
                      required
                      className="form-input"
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label htmlFor="edit-category">Categoria *</label>
                  <input
                    type="text"
                    id="edit-category"
                    value={formData.category}
                    onChange={(e) => setFormData({...formData, category: e.target.value})}
                    required
                    className="form-input"
                  />
                </div>
                <div className="form-actions">
                  <button 
                    type="button"
                    className="action-button secondary"
                    onClick={() => setShowEditModal(false)}
                  >
                    Cancelar
                  </button>
                  <button type="submit" className="action-button primary">
                    Salvar Alterações
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StockPage;