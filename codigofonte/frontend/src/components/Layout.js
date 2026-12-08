import React from 'react';
import { Outlet } from 'react-router-dom'; // 1. Importar o Outlet
import Sidebar from './Sidebar';

// (Opcional) Importe o CSS do Layout
import './Layout.css'; 

// 2. O Layout não recebe mais 'children' como prop
const Layout = () => { 
  return (
    // 3. Classe "app-layout" para corresponder ao CSS
    <div className="app-layout"> 
      <Sidebar />
      <div className="main-content">
        <main className="page-wrapper">
          {/* 4. CORREÇÃO PRINCIPAL: 
            Usamos <Outlet /> em vez de {children}.
            O React Router irá injetar (Dashboard, ProductsPage, etc.) aqui.
          */}
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;


