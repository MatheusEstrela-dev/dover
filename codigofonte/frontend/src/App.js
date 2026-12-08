import React from "react";
// Importar 'BrowserRouter' como 'Router' para manter seu padrão
import { Route, BrowserRouter as Router, Routes } from "react-router-dom";
import "./App.css";

// --- Componentes do seu novo App.js ---
import Dashboard from "./components/Dashboard";
import Layout from "./components/Layout"; // Este é o seu MainLayout
import Login from "./components/Login";
import OrdersPage from "./components/OrdersPage";
import ProductsPage from "./components/ProductsPage";
import RHPage from "./components/RHPage";
import RoutesPage from "./components/RoutesPage";
import StockPage from "./components/StockPage";
import StoresPage from "./components/StoresPage";
import ManualPage from "./components/ManualPage";
import FAQPage from "./components/FAQPage";
import AboutPage from "./components/AboutPage";

// --- Componente de Autenticação (Obrigatório) ---
import ProtectedRoute from "./components/ProtectedRoute";

// Componente de placeholder (ótima ideia, vamos manter)
const PlaceholderPage = ({ title, subtitle }) => (
  <div className="fade-in">
    <div className="page-header">
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">{subtitle}</p>
    </div>
    <div className="page-content">
      <div className="summary-card">
        <div className="summary-header">
          <span className="summary-title">Em Desenvolvimento</span>
          <span style={{ fontSize: "24px" }}>🚧</span>
        </div>
        <div className="summary-content">
          <p className="summary-description">
            Esta página está em desenvolvimento. Em breve você poderá acessar
            todas as funcionalidades.
          </p>
        </div>
      </div>
    </div>
  </div>
);

// O <AppLayout> foi removido. A lógica dele agora
// é controlada pelo <ProtectedRoute> e <Layout> abaixo.

function App() {
  return (
    <Router>
      <Routes>
        {/* Rotas Públicas: Página de Login */}
        {/* / e /login levam para a página de Login */}
        <Route path="/login" element={<Login />} />
        <Route path="/" element={<Login />} />

        {/* Rotas Protegidas */}
        {/* O <ProtectedRoute> é o "Guardião" */}
        <Route element={<ProtectedRoute />}>
          
          {/* O <Layout> contém a sidebar, navbar, etc. */}
          <Route element={<Layout />}>
            
            {/* Páginas filhas que aparecem dentro do Layout */}
            
            {/* Rotas Principais */}
            <Route path="/inicio" element={<Dashboard />} />
            <Route path="/performance" element={<Dashboard />} />

            {/* Módulos Implementados */}
            <Route path="/pedidos" element={<OrdersPage />} />
            <Route path="/produtos" element={<ProductsPage />} />
            <Route path="/estoque" element={<StockPage />} />
            <Route path="/lojas" element={<StoresPage />} />
            <Route path="/manual" element={<ManualPage />} />
            <Route path="/faq" element={<FAQPage />} />
            <Route path="/sobre" element={<AboutPage />} />

            {/* Módulos em Desenvolvimento */}
            <Route path="/rotas" element={<RoutesPage />} />
            <Route
              path="/transportes"
              element={
                <PlaceholderPage
                  title="Transportes"
                  subtitle="Controle de transportadoras e veículos"
                />
              }
            />
            <Route
              path="/analytics"
              element={
                <PlaceholderPage
                  title="Analytics"
                  subtitle="Análises e insights de dados"
                />
              }
            />
            <Route
              path="/relatorios"
              element={
                <PlaceholderPage
                  title="Relatórios"
                  subtitle="Relatórios detalhados do sistema"
                />
              }
            />
            <Route
              path="/monitor"
              element={
                <PlaceholderPage
                  title="Monitor"
                  subtitle="Monitoramento em tempo real"
                />
              }
            />
            <Route
              path="/relatorio"
              element={
                <PlaceholderPage
                  title="Relatório Dover"
                  subtitle="Relatórios específicos do Dover"
                />
              }
            />
            <Route
              path="/powerbi"
              element={
                <PlaceholderPage
                  title="Power BI"
                  subtitle="Dashboards e relatórios avançados"
                />
              }
            />
            <Route path="/rh" element={<RHPage />} />
            <Route
              path="/ajuda"
              element={
                <PlaceholderPage title="Ajuda" subtitle="Central de ajuda e FAQ" />
              }
            />
            <Route
              path="/sair"
              element={
                // O botão de "Sair" no seu Layout deve
                // limpar o localStorage e navegar para "/"
                <PlaceholderPage
                  title="Logout"
                  subtitle="Você foi desconectado com sucesso"
                />
              }
            />
          </Route>
        </Route>

        {/* Rota "Não Encontrado" (Pega-tudo) */}
        <Route 
          path="*" 
          element={
            <div style={{ padding: '2rem', color: 'white', backgroundColor: '#01122c', height: '100vh' }}>
              <h1>404 - Página Não Encontrada</h1>
              <p>A rota que você tentou acessar não existe.</p>
            </div>
          } 
        />
        
      </Routes>
    </Router>
  );
}

export default App;