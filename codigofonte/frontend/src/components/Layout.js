import React, { useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';

import './Layout.css';
// Carregado depois dos estilos da Sidebar: controla a barra recolhível e o layout no celular
import './LayoutResponsive.css';

const CHAVE_SIDEBAR_RECOLHIDA = 'dover.sidebarRecolhida';

/**
 * Layout das páginas autenticadas.
 * - Desktop: a barra lateral pode ser recolhida para só os ícones (a escolha fica salva).
 * - Celular/tablet: a barra vira uma gaveta aberta pelo botão ☰ da barra superior.
 */
const Layout = () => {
  const location = useLocation();
  const [recolhida, setRecolhida] = useState(
    () => localStorage.getItem(CHAVE_SIDEBAR_RECOLHIDA) === '1'
  );
  const [menuAberto, setMenuAberto] = useState(false);

  useEffect(() => {
    localStorage.setItem(CHAVE_SIDEBAR_RECOLHIDA, recolhida ? '1' : '0');
  }, [recolhida]);

  // Fecha a gaveta ao trocar de página
  useEffect(() => {
    setMenuAberto(false);
  }, [location.pathname]);

  // Fecha a gaveta com Esc
  useEffect(() => {
    if (!menuAberto) return undefined;
    const aoTeclar = (evento) => {
      if (evento.key === 'Escape') setMenuAberto(false);
    };
    window.addEventListener('keydown', aoTeclar);
    return () => window.removeEventListener('keydown', aoTeclar);
  }, [menuAberto]);

  const alternarRecolhida = useCallback(() => setRecolhida((valor) => !valor), []);
  const fecharMenu = useCallback(() => setMenuAberto(false), []);

  const classes = ['app-layout'];
  if (recolhida) classes.push('sidebar-recolhida');
  if (menuAberto) classes.push('menu-aberto');

  return (
    <div className={classes.join(' ')}>
      <Sidebar
        recolhida={recolhida}
        onAlternarRecolhida={alternarRecolhida}
        onFechar={fecharMenu}
      />
      <div className="sidebar-fundo" onClick={fecharMenu} aria-hidden="true" />
      <div className="main-content">
        <header className="barra-topo">
          <button
            type="button"
            className="botao-menu"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
          >
            ☰
          </button>
          <span className="barra-topo-logo">🧭 DOVER</span>
        </header>
        <main className="page-wrapper">
          {/* O React Router injeta a página atual (Dashboard, ProductsPage etc.) aqui */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
