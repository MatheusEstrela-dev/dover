import React, { useEffect, useState } from 'react';
// Importar as novas mutations do serviço
import { fetchUsers, createUser, updateUser, deleteUser } from '../services/graphql';
import './RHPage.css';

const RHPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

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

  // Estado para total de administradores
  const [totalAdmins, setTotalAdmins] = useState(0);

  // Estados dos Modais e Formulário
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
  });
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    // Carrega os usuários sempre que a 'currentPage' mudar
    loadUsers(currentPage);
    // Carrega o total de administradores
    loadTotalAdmins();
  }, [currentPage]);

  const loadUsers = async (page) => {
    try {
      setLoading(true);
      setError(null);
      
      // Passa os parâmetros de paginação para o fetchUsers
      const paginationInput = { page: page, per_page: 10 };
      // Passa os filtros (se houver)
      const filterInput = searchTerm ? { name: searchTerm, email: searchTerm } : null; // Exemplo de filtro
      
      const result = await fetchUsers(filterInput, paginationInput);
      
      if (result && result.items) {
        setUsers(result.items);
        setPaginationInfo(result.pagination);
      } else {
        setUsers([]);
        setPaginationInfo({ page: 1, perPage: 10, total: 0, totalPages: 1, hasNext: false, hasPrev: false });
      }
    } catch (err) {
      console.error('Erro ao carregar usuários:', err);
      setError('Erro ao carregar usuários. Verifique a conexão com a API.');
    } finally {
      setLoading(false);
    }
  };

  // Função para carregar apenas o total de administradores
  const loadTotalAdmins = async () => {
    try {
      const adminFilter = { role: 'ADMIN' };
      const adminResult = await fetchUsers(adminFilter, { page: 1, per_page: 1 });
      const total = adminResult?.pagination?.total || 0;
      setTotalAdmins(total);
    } catch (err) {
      console.error('Erro ao carregar total de administradores:', err);
      // Em caso de erro, mantém o valor padrão (0)
    }
  };
  
  // Função de busca (volta para a página 1 ao buscar)
  const handleSearch = () => {
       setCurrentPage(1); // Reseta para a página 1
       loadUsers(1); // Recarrega os dados com o filtro (loadUsers precisa ser ajustado para usar searchTerm)
       // NOTA: Para a busca funcionar com paginação, a lógica de filtro no backend é ideal.
       // Por enquanto, o filtro é local (filteredUsers)
  };

  // Filtro local (aplica-se apenas aos usuários da página atual)
  const filteredUsers = users.filter(user =>
    (user.name && user.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (user.email && user.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  // --- Funções de Status e Cargo ---
  const getStatusColor = (user) => {
    if (!user.isActive) return '#c53030'; // Vermelho para Inativo
    return user.role === 'admin' ? '#45b7d1' : '#2f855a'; // Azul para Admin, Verde para Ativo
  };

  const getStatusText = (user) => {
    if (!user.isActive) return 'Inativo';
    if (user.role === 'admin') return 'Admin';
    return 'Usuário'; // Padrão
  };

  // --- Funções dos Modais ---
  const openCreateModal = () => {
    setEditingUser(null);
    setFormData({ name: '', email: '', age: '' });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (user) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      age: user.age || '', // Garante que age não seja null
    });
    setFormError(null);
    setIsModalOpen(true);
  };

  const openDeleteModal = (user) => {
    setUserToDelete(user);
    setIsDeleteModalOpen(true);
  };

  const closeModals = () => {
    setIsModalOpen(false);
    setIsDeleteModalOpen(false);
    setEditingUser(null);
    setUserToDelete(null);
    setFormError(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // --- Funções de CRUD ---
  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);

    const userData = {
      name: formData.name,
      email: formData.email,
      age: formData.age ? parseInt(formData.age, 10) : null,
    };

    if (userData.age !== null && isNaN(userData.age)) {
      setFormError("Idade deve ser um número válido.");
      return;
    }

    try {
      if (editingUser) {
        await updateUser(editingUser.id, userData);
      } else {
        await createUser(userData);
      }
      closeModals();
      loadUsers(currentPage); // Recarrega a página atual
      loadTotalAdmins(); // Recarrega o total de administradores
    } catch (err) {
      console.error("Erro ao salvar usuário:", err);
      setFormError(err.message || "Falha ao salvar usuário.");
    }
  };

  const handleDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete.id);
      closeModals();
      // Se o usuário deletado for o último da página, volta uma página
      if (users.length === 1 && currentPage > 1) {
          setCurrentPage(currentPage - 1);
      } else {
          loadUsers(currentPage); // Recarrega a página atual
      }
      loadTotalAdmins(); // Recarrega o total de administradores
    } catch (err) {
      console.error("Erro ao deletar usuário:", err);
      setError("Falha ao deletar usuário: " + err.message);
      closeModals();
    }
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

  // Estatísticas para os cards
  // Nota: As estatísticas de ativos/inativos são calculadas apenas com base na página atual
  // O total de administradores é carregado do backend (total de todo o banco)
  const totalUsers = paginationInfo.total || users.length;
  const activeUsers = users.filter(u => u.isActive !== false).length; // Considera undefined como ativo
  const adminUsers = totalAdmins; // Usa o total carregado do backend
  const inactiveUsers = users.filter(u => u.isActive === false).length;

  return (
    <div className="rh-page">
      <div className="page-header">
        <h1 className="page-title">Recursos Humanos</h1>
        <p className="page-subtitle">Gestão de pessoal e equipes</p>
      </div>

      {/* Estatísticas */}
      <div className="stats-container">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-content">
            <h3>{totalUsers}</h3>
            <p>Total de Usuários</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">✅</div>
          <div className="stat-content">
            <h3>{activeUsers}</h3>
            <p>Usuários Ativos</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👑</div>
          <div className="stat-content">
            <h3>{adminUsers}</h3>
            <p>Administradores</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">❌</div>
          <div className="stat-content">
            <h3>{inactiveUsers}</h3>
            <p>Usuários Inativos</p>
          </div>
        </div>
      </div>

      <div className="rh-controls">
        <div className="search-container">
          <input
            type="text"
            placeholder="Buscar por nome ou email (na página atual)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
          {/* Removido o botão de busca extra, pois o filtro é local e instantâneo.
            Para busca no backend, descomente o handleSearch e o botão.
          */}
        </div>
        <div className="actions-container">
          <button onClick={openCreateModal} className="create-button">
            ➕ Novo Usuário
          </button>
          <button onClick={() => { loadUsers(currentPage); loadTotalAdmins(); }} className="reload-button" disabled={loading}>
            {loading ? '🔄' : '🔄'} Recarregar Usuários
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
          <p>Carregando usuários...</p>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="no-data-message">
          <div className="no-data-icon">👥</div>
          <div className="no-data-content">
            <h3>Nenhum usuário encontrado</h3>
            <p>Não há usuários cadastrados no sistema.</p>
          </div>
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="users-container">
          <div className="users-grid">
            {filteredUsers.map((user) => (
              <div key={user.id} className="user-card">
                <div className="user-header">
                  <div className="user-avatar" style={{ backgroundColor: getStatusColor(user) }}>
                    {user.name ? user.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div className="user-info">
                    <h3 className="user-name">{user.name || '(Sem Nome)'}</h3>
                    <p className="user-email">{user.email || '(Sem Email)'}</p>
                  </div>
                  <div
                    className="user-status"
                    style={{ backgroundColor: getStatusColor(user) }}
                  >
                    {/* Exibe o Status e Cargo reais */}
                    {getStatusText(user)}
                  </div>
                </div>

                <div className="user-details">
                  <div className="detail-item">
                    <span className="detail-label">ID:</span>
                    <span className="detail-value">{user.id}</span>
                  </div>
                  {user.age && (
                    <div className="detail-item">
                      <span className="detail-label">Idade:</span>
                      <span className="detail-value">{user.age} anos</span>
                    </div>
                  )}
                  <div className="detail-item">
                    <span className="detail-label">Criado em:</span>
                    <span className="detail-value">
                      {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                </div>

                <div className="user-actions">
                  <button className="action-button primary" onClick={() => alert(`Detalhes de: ${user.name}`)}>
                    Ver Detalhes
                  </button>
                  <button className="action-button secondary" onClick={() => openEditModal(user)}>
                    Editar
                  </button>
                  <button className="action-button danger" onClick={() => openDeleteModal(user)}>
                    {/* O texto do botão agora reflete a ação real (Deletar) */}
                    Deletar
                  </button>
                </div>
              </div>
            ))}
          </div>
          
          {/* --- Controles de Paginação --- */}
          <div className="pagination-controls">
             <button 
                onClick={goToPrevPage} 
                disabled={!paginationInfo.hasPrev || loading}
                className="pagination-button"
             >
                ⬅️ Anterior
             </button>
             <span>
                Página {paginationInfo.page} de {paginationInfo.totalPages}
             </span>
             <button 
                onClick={goToNextPage} 
                disabled={!paginationInfo.hasNext || loading}
                className="pagination-button"
             >
                Próxima ➡️
             </button>
          </div>

        </div>
      )}

      {/* Modal de Criar/Editar Usuário */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingUser ? "Editar Usuário" : "Criar Novo Usuário"}</h2>
              <button className="modal-close" onClick={closeModals}>×</button>
            </div>
            <div className="modal-body">
              {formError && (
                <div className="form-error-message">{formError}</div>
              )}
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label>Nome:</label>
                  <input type="text" name="name" value={formData.name} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Email:</label>
                  <input type="email" name="email" value={formData.email} onChange={handleInputChange} required />
                </div>
                <div className="form-group">
                  <label>Idade (Opcional):</label>
                  <input type="number" name="age" value={formData.age} onChange={handleInputChange} />
                </div>
                
                <div className="modal-footer">
                  <button type="button" className="action-button secondary" onClick={closeModals}>
                    Cancelar
                  </button>
                  <button type="submit" className="action-button primary" disabled={loading}>
                    {loading ? "Salvando..." : (editingUser ? "Salvar Alterações" : "Criar Usuário")}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Confirmação de Delete */}
      {isDeleteModalOpen && userToDelete && (
         <div className="modal-overlay" onClick={closeModals}>
          <div className="modal-content confirmation-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Confirmar Exclusão</h2>
              <button className="modal-close" onClick={closeModals}>×</button>
            </div>
            <div className="modal-body">
              <p>
                 Tem certeza que deseja DELETAR PERMANENTEMENTE o usuário 
                 <strong> "{userToDelete.name}"</strong>?
                 <br/><br/>
                 <strong style={{color: '#e53e3e'}}>Esta ação não pode ser desfeita.</strong>
              </p>
            </div>
             <div className="modal-footer">
                <button type="button" className="action-button secondary" onClick={closeModals} disabled={loading}>
                  Cancelar
                </button>
                <button type="button" className="action-button danger" onClick={handleDelete} disabled={loading}>
                  {loading ? "Deletando..." : "Sim, Deletar"}
                </button>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default RHPage;

