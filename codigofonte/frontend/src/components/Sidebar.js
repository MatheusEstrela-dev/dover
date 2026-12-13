import React, { useMemo } from 'react'; // Importa useMemo
// Importa Link, useLocation e useNavigate
import { Link, useLocation, useNavigate } from 'react-router-dom';
// Importa o CSS para aplicar os estilos
import './Sidebar.css'; 

// recolhida/onAlternarRecolhida: barra só com ícones no desktop; onFechar: fecha a gaveta no celular
const Sidebar = ({ recolhida = false, onAlternarRecolhida = () => {}, onFechar = () => {} }) => {
  const location = useLocation();
  const navigate = useNavigate(); // Hook para fazer o redirecionamento

  // --- NOVO: LÊ OS DADOS DO USUÁRIO DO LOCALSTORAGE ---
  const currentUser = useMemo(() => {
    const userString = localStorage.getItem('user');
    if (!userString) {
      return null;
    }
    try {
      // Converte a string JSON de volta para um objeto
      return JSON.parse(userString);
    } catch (e) {
      console.error("Falha ao analisar dados do usuário:", e);
      return null;
    }
  }, []); // O array vazio [] significa que isto só executa uma vez

  // Verificar se o usuário é ADMIN
  const isAdmin = currentUser?.role?.toUpperCase() === 'ADMIN';

  const menuItems = [
    {
      section: 'MENU PRINCIPAL',
      items: [
        {
          path: '/performance',
          name: 'Performance',
          icon: '📊',
          badge: 'Live'
        },
        {
          path: '/rotas',
          name: 'Rotas',
          icon: '📍'
        },
        {
          path: '/produtos',
          name: 'Produtos',
          icon: '📦'
        },
        {
          path: '/pedidos',
          name: 'Pedidos',
          icon: '📋'
        },
        {
          path: '/lojas',
          name: 'Lojas',
          icon: '🏪'
        },
        {
          path: '/estoque',
          name: 'Estoque',
          icon: '📦'
        },
        // RH - apenas para ADMIN
        ...(isAdmin ? [{
          path: '/rh',
          name: 'RH',
          icon: '👥'
        }] : [])
      ]
    },
    {
      section: 'SUPORTE',
      items: [
        {
          path: '/manual',
          name: 'Manual',
          icon: '📖'
        },
        {
          path: '/faq',
          name: 'FAQ',
          icon: '❓'
        },
        {
          path: '/sobre',
          name: 'Sobre',
          icon: 'ℹ️'
        }
      ]
    }
  ];

  /**
   * Função de Logout
   * Limpa o localStorage e redireciona para a página de login.
   */
  const handleLogout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    navigate('/'); // Redireciona para o login
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <div className="logo-icon">🧭</div>
          <span className="logo-texto">DOVER</span>
        </div>
        <button
          type="button"
          className="botao-recolher"
          onClick={onAlternarRecolhida}
          aria-label={recolhida ? 'Expandir menu' : 'Recolher menu'}
          title={recolhida ? 'Expandir menu' : 'Recolher menu'}
        >
          {recolhida ? '»' : '«'}
        </button>
        <button
          type="button"
          className="botao-fechar-menu"
          onClick={onFechar}
          aria-label="Fechar menu"
        >
          ✕
        </button>
      </div>

      <nav className="nav-menu" aria-label="Menu principal">
        {menuItems.map((section, sectionIndex) => (
          <div key={sectionIndex} className="nav-section">
            <div className="nav-section-title">{section.section}</div>
            {section.items.map((item, itemIndex) => (
              <Link
                key={itemIndex}
                to={item.path}
                title={item.name}
                onClick={onFechar}
                className={`nav-item ${
                  location.pathname === item.path ? 'active' : ''
                } ${item.badge === 'Live' ? 'live' : ''}`}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.name}</span>
                {item.badge && (
                  <span className={`badge ${item.badge.toLowerCase()}`}>
                    {item.badge}
                  </span>
                )}
              </Link>
            ))}
          </div>
        ))}
      </nav>
      
      <div className="sidebar-footer">
        {/* --- BLOCO DE PERFIL DO USUÁRIO ADICIONADO --- */}
        {currentUser && (
          <div className="user-profile">
            <div className="user-avatar">
              {currentUser.name ? currentUser.name.charAt(0).toUpperCase() : '?'}
            </div>
            <div className="user-profile-info">
              <span className="user-profile-name">
                {currentUser.name || 'Usuário'}
              </span>
              <span className="user-profile-email">
                {currentUser.email || 'Email não disponível'}
              </span>
            </div>
          </div>
        )}
        
        {/* Botão Sair */}
        <div className="nav-item logout-button" onClick={handleLogout} title="Sair" style={{ cursor: 'pointer' }}>
          <span className="nav-icon">↗️</span>
          <span className="nav-label">Sair</span>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;


