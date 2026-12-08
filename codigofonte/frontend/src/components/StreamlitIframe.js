import React, { useEffect, useState } from 'react';
import '../styles/index.css';

/**
 * Componente para incorporar o dashboard Streamlit via iframe
 * Integra o Streamlit (localhost:8501) no React (localhost:3000)
 */
const StreamlitIframe = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [streamlitUrl] = useState('http://localhost:8501');

  useEffect(() => {
    // Verificar se o Streamlit está rodando
    checkStreamlitStatus();
  }, []);

  const checkStreamlitStatus = async () => {
    try {
      const response = await fetch(streamlitUrl, { 
        method: 'HEAD',
        mode: 'no-cors' // Para evitar problemas de CORS
      });
      setIsError(false);
    } catch (error) {
      console.warn('Streamlit não está rodando em localhost:8501');
      setIsError(true);
    } finally {
      setIsLoading(false);
    }
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
    setIsError(false);
  };

  const handleIframeError = () => {
    setIsLoading(false);
    setIsError(true);
  };

  const retryConnection = () => {
    setIsLoading(true);
    setIsError(false);
    checkStreamlitStatus();
  };

  if (isError) {
    return (
      <div className="streamlit-iframe-container">
        <div className="streamlit-error">
          <div className="error-content">
            <h3>🚀 Dashboard Streamlit Não Encontrado</h3>
            <p>
              O dashboard Streamlit não está rodando em <code>localhost:8501</code>
            </p>
            <div className="error-instructions">
              <h4>Para iniciar o Streamlit:</h4>
              <ol>
                <li>Abra um terminal na pasta do projeto</li>
                <li>Execute: <code>cd codigofonte/backend/DASHBOARD</code></li>
                <li>Execute: <code>streamlit run dash_projeto_dover.py</code></li>
                <li>Aguarde o Streamlit iniciar na porta 8501</li>
              </ol>
            </div>
            <button onClick={retryConnection} className="btn btn-primary">
              🔄 Tentar Novamente
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="streamlit-iframe-container">
      {isLoading && (
        <div className="streamlit-loading">
          <div className="loading-spinner">
            <div className="spinner"></div>
            <p>Carregando Dashboard Streamlit...</p>
          </div>
        </div>
      )}

      <div className="streamlit-iframe-wrapper">
        <iframe
          src={streamlitUrl}
          title="Dashboard Streamlit"
          className="streamlit-iframe"
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          sandbox="allow-same-origin allow-scripts allow-forms allow-downloads"
        />
      </div>
    </div>
  );
};

export default StreamlitIframe;
