import React from 'react';

// 1. Lê o URL da variável de ambiente.
// Em produção (Azure), isto será "https://dashboarddover.azurewebsites.net"
// Em desenvolvimento (local), será "http://localhost:8501"
const streamlitUrl = process.env.REACT_APP_STREAMLIT_URL || 'https://dashboarddover.azurewebsites.net';

const styles = {
  container: {
    width: '100%',
    // Ajustado para preencher o espaço dentro do Layout.js
    // (calc(100vh - 4rem) pode ser '100%' dependendo do seu Layout)
    height: 'calc(100vh - 60px)', // Ajuste '60px' se o seu header tiver altura diferente
    backgroundColor: '#01122C', // Fundo escuro
    boxSizing: 'border-box',
  },
  iframe: {
    width: '100%',
    height: '100%',
    border: 'none',
    borderRadius: '8px', // Opcional
  }
};

const Dashboard = () => {
  return (
    <div className="fade-in" style={styles.container}>
      <iframe
        src={streamlitUrl} // <-- AQUI ESTÁ A CORREÇÃO
        title="Dashboard de Performance Dover"
        style={styles.iframe}
        // Opcional: permite que o iframe use ecrã inteiro, etc.
        allow="accelerometer; gyroscope; payment; fullscreen" 
      />
    </div>
  );
};

export default Dashboard;
