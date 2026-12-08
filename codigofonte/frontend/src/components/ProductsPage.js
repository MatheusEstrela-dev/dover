import React, { useEffect, useState } from 'react';
import { createProduct, deleteProduct, exportProducts, fetchProducts, updateProduct } from '../services/graphql';
import './ProductsPage.css';

const ProductsPage = () => {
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
      
      // 1. Prepara os argumentos de paginação
      const paginationInput = { page: page, per_page: 10 };
      // (O filtro é local por enquanto, mas poderia ser enviado aqui)
      
      // 2. Chama fetchProducts com paginação
      const result = await fetchProducts(null, paginationInput); 
      
      if (result && result.items) {
        setProducts(result.items); // Define os produtos da página atual
        setPaginationInfo(result.pagination); // Salva as informações de paginação
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Error loading products. Check API connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Funções de CRUD (Create, Update, Delete)
  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      setError(null);
      await createProduct(formData);
      setShowCreateModal(false);
      resetForm();
      loadProducts(currentPage); // Recarrega a página atual
    } catch (err) {
      console.error(err);
      setError('Erro ao criar produto: ' + err.message);
    }
  };

  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    try {
      setError(null);
      await updateProduct(editingProduct.id, formData);
      setShowEditModal(false);
      setEditingProduct(null);
      resetForm();
      loadProducts(currentPage); // Recarrega a página atual
    } catch (err) {
      console.error(err);
      setError('Erro ao atualizar produto: ' + err.message);
    }
  };

  const handleDeleteProduct = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este produto?')) {
      try {
        await deleteProduct(id);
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
      price: product.price,
      category: product.category,
      stock: product.stock
    });
    setError(null); // Limpa erros antigos
    setShowEditModal(true);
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


  // O filtro agora é local, aplicado sobre os 'products' da página atual
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = filterCategory === 'todos' || product.category === filterCategory;
    
    let matchesStock = true;
    if (filterStock === 'alto') matchesStock = product.stock >= 50;
    else if (filterStock === 'medio') matchesStock = product.stock >= 10 && product.stock < 50;
    else if (filterStock === 'baixo') matchesStock = product.stock >= 1 && product.stock < 10;
    else if (filterStock === 'esgotado') matchesStock = product.stock === 0;

    return matchesSearch && matchesCategory && matchesStock;
  });

  // KPI (Total de Produtos) agora usa o total real do banco de dados
  const totalProducts = paginationInfo.total; 
  const totalStock = products.reduce((sum, product) => sum + product.stock, 0); // (Nota: isto é o estoque da PÁGINA ATUAL)
  const uniqueCategories = [...new Set(products.map(p => p.category))];
  const lowStockProducts = products.filter(p => p.stock < 10 && p.stock > 0).length;

  return (
    <div className="products-page">
      <div className="page-header">
        <h1 className="page-title">Catálogo de Produtos</h1>
        <p className="page-subtitle">Gerencie o catálogo de produtos e informações detalhadas</p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">🛍️</div>
          <div className="stat-content">
            {/* CORRIGIDO: Mostra o total real do banco */}
            <h3>{totalProducts}</h3>
            <p>Total de Produtos</p>
          </div>
        </div>
        {/* (Outras estatísticas continuam sendo da página atual) */}
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-content">
            <h3>{totalStock}</h3>
            <p>Unidades (Pág. Atual)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏷️</div>
          <div className="stat-content">
            <h3>{uniqueCategories.length}</h3>
            <p>Categorias (Pág. Atual)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-content">
            <h3>{lowStockProducts}</h3>
            <p>Baixo Estoque (Pág. Atual)</p>
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className="products-controls">
        <div className="search-container">
          <input
            type="text"
            className="search-input"
            placeholder="Buscar por nome (na página atual)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="container-filter">
          <div className="filter-container">
            <label htmlFor="category-filter">Categoria:</label>
            <select
              id="category-filter"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="filter-select"
            >
              <option value="todos">Todas</option>
              {uniqueCategories.map(category => (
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
            ➕ Novo Produto
          </button>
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
      
      {/* (Debug Panel - sem alterações) */}

      {error && (
        <div className="error-message">
          <div className="error-icon">❌</div>
          <div className="error-content">
            <h3>Erro</h3>
            <p>{error}</p>
          </div>
        </div>
      )}

      {loading && (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Carregando produtos...</p>
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <div className="no-data-message">
          <div className="no-data-icon">🛍️</div>
          <div className="no-data-content">
            <h3>Nenhum produto encontrado</h3>
            <p>Não há produtos cadastrados no sistema.</p>
          </div>
        </div>
      )}

      {/* Grid de Produtos (agora usa 'filteredProducts') */}
      {!loading && !error && products.length > 0 && (
        <div className="products-grid-container"> {/* Container para grid e paginação */}
          <div className="products-grid">
            {filteredProducts.map((product) => (
              <div key={product.id} className="product-card">
                <div className="product-header">
                  <h3 className="product-name">{product.name}</h3>
                  <span className={`product-stock-status ${product.stock === 0 ? 'esgotado' : product.stock < 10 ? 'baixo' : 'disponivel'}`}>
                    {product.stock === 0 ? 'Esgotado' : `${product.stock} em estoque`}
                  </span>
                </div>
                <p className="product-category">{product.category}</p>
                <p className="product-price">R$ {product.price?.toFixed(2) || '0.00'}</p>
                <div className="product-actions">
                  <button 
                    className="action-button primary"
                    onClick={() => setSelectedProduct(product)}
                  >
                    Ver Detalhes
                  </button>
                  <button 
                    className="action-button secondary"
                    onClick={() => {
                      setError(null);
                      openEditModal(product);
                    }}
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
            ))}
          </div>

          {/* --- Controles de Paginação --- */}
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

      {/* (Modais de Criar, Editar e Detalhes - sem alterações) */}

      {/* Modal de Criação de Produto */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Novo Produto</h2>
              <button className="modal-close" onClick={() => setShowCreateModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleCreateProduct}>
                <div className="form-group">
                  <label>Nome:</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Descrição:</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange}></textarea>
                </div>
                <div className="form-group">
                  <label>Preço:</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange} step="0.01" required />
                </div>
                <div className="form-group">
                  <label>Categoria:</label>
                  <input type="text" name="category" value={formData.category} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Estoque:</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} required />
                </div>
                <div className="modal-footer">
                  <button type="button" className="action-button secondary" onClick={() => setShowCreateModal(false)}>Cancelar</button>
                  <button type="submit" className="action-button primary">Criar Produto</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Edição de Produto */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Editar Produto - {editingProduct?.name}</h2>
              <button className="modal-close" onClick={() => setShowEditModal(false)}>×</button>
            </div>
            <div className="modal-body">
              <form onSubmit={handleUpdateProduct}>
                <div className="form-group">
                  <label>Nome:</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Descrição:</label>
                  <textarea name="description" value={formData.description} onChange={handleInputChange}></textarea>
                </div>
                <div className="form-group">
                  <label>Preço:</label>
                  <input type="number" name="price" value={formData.price} onChange={handleInputChange} step="0.01" required />
                </div>
                <div className="form-group">
                  <label>Categoria:</label>
                  <input type="text" name="category" value={formData.category} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Estoque:</label>
                  <input type="number" name="stock" value={formData.stock} onChange={handleInputChange} required />
                </div>
                <div className="modal-footer">
                  <button type="button" className="action-button secondary" onClick={() => setShowEditModal(false)}>Cancelar</button>
                  <button type="submit" className="action-button primary">Salvar Alterações</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Detalhes do Produto */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Detalhes do Produto - {selectedProduct.name}</h2>
              <button 
                className="modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="product-details">
                <div className="detail-section">
                  <h3>Informações Gerais</h3>
                  <p><strong>ID:</strong> {selectedProduct.id}</p>
                  <p><strong>Nome:</strong> {selectedProduct.name}</p>
                  <p><strong>Descrição:</strong> {selectedProduct.description || 'N/A'}</p>
                  <p><strong>Preço:</strong> R$ {selectedProduct.price?.toFixed(2) || '0.00'}</p>
                  <p><strong>Categoria:</strong> {selectedProduct.category}</p>
                  <p><strong>Estoque:</strong> {selectedProduct.stock}</p>
                  <p><strong>Criado em:</strong> {new Date(selectedProduct.createdAt).toLocaleDateString('pt-BR')} {new Date(selectedProduct.createdAt).toLocaleTimeString('pt-BR')}</p>
                  <p><strong>Última Atualização:</strong> {new Date(selectedProduct.updatedAt).toLocaleDateString('pt-BR')} {new Date(selectedProduct.updatedAt).toLocaleTimeString('pt-BR')}</p>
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
    </div>
  );
};

export default ProductsPage;
