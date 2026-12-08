import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';

const ProtectedRoute = () => {
  // 1. Verifica se o token existe no localStorage
  const token = localStorage.getItem('authToken');
  console.log("ProtectedRoute: Verificando token..."); // <-- DEBUG

  // 2. Se o token NÃO existir, redireciona para login
  if (!token) {
    console.log("ProtectedRoute: Token NÃO encontrado. Redirecionando para /"); // <-- DEBUG
    return <Navigate to="/" replace />;
  }

  // 3. Se o token EXISTIR, permite o acesso
  console.log("ProtectedRoute: Token encontrado. Permitindo acesso."); // <-- DEBUG
  return <Outlet />;
};

export default ProtectedRoute;
