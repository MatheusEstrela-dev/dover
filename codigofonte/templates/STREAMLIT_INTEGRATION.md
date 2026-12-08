# Integração Dashboard Streamlit via Iframe

## Visão Geral

Esta implementação integra o dashboard Streamlit (rodando em `localhost:8501`) diretamente na aplicação React (rodando em `localhost:3000`) através de um iframe, permitindo que o dashboard apareça na seção "Visão Geral".

## Arquitetura da Solução

### 1. Componente StreamlitIframe

- **Localização**: `src/components/StreamlitIframe.js`
- **Função**: Incorpora o Streamlit via iframe
- **Recursos**: Detecção de status, tratamento de erros, loading states

### 2. Estilos Dedicados

- **Localização**: `src/styles/components/streamlit-iframe.css`
- **Função**: Estilos específicos para o iframe
- **Recursos**: Responsividade, animações, estados visuais

## Como Funciona

### 1. Detecção Automática

```javascript
const checkStreamlitStatus = async () => {
  try {
    const response = await fetch(streamlitUrl, {
      method: "HEAD",
      mode: "no-cors",
    });
    setIsError(false);
  } catch (error) {
    setIsError(true);
  }
};
```

### 2. Iframe Integrado

```jsx
<iframe
  src="http://localhost:8501"
  title="Dashboard Streamlit"
  className="streamlit-iframe"
  onLoad={handleIframeLoad}
  onError={handleIframeError}
  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  sandbox="allow-same-origin allow-scripts allow-forms allow-downloads"
/>
```

### 3. Estados Visuais

- **Loading**: Spinner enquanto carrega
- **Error**: Instruções para iniciar o Streamlit
- **Success**: Dashboard funcionando normalmente

## Configuração Necessária

### 1. Iniciar o Streamlit

```bash
# No terminal, navegue até a pasta do dashboard
cd codigofonte/backend/DASHBOARD

# Execute o Streamlit
streamlit run dash_projeto_dover.py

# O Streamlit iniciará em http://localhost:8501
```

### 2. Iniciar o React

```bash
# Em outro terminal, na raiz do frontend
cd codigofonte/frontend

# Execute o React
npm start

# O React iniciará em http://localhost:3000
```

### 3. Acessar a Integração

1. Abra `http://localhost:3000`
2. Navegue até "Visão Geral"
3. O dashboard Streamlit aparecerá integrado na página

## Recursos Implementados

### 1. Detecção de Status

- ✅ Verifica se Streamlit está rodando
- ✅ Mostra instruções se não estiver ativo
- ✅ Botão para tentar reconectar

### 2. Interface Responsiva

- ✅ Adapta-se a diferentes tamanhos de tela
- ✅ Layout otimizado para mobile e desktop
- ✅ Iframe redimensionável

### 3. Estados Visuais

- ✅ Loading spinner durante carregamento
- ✅ Mensagens de erro informativas
- ✅ Indicador de status online/offline

### 4. Segurança

- ✅ Sandbox do iframe configurado
- ✅ Permissões específicas definidas
- ✅ Tratamento de erros de CORS

## Estrutura de Arquivos

```
src/
├── components/
│   ├── StreamlitIframe.js          # Componente principal
│   ├── StreamlitDashboard.js       # Versão mockada (backup)
│   └── Dashboard.js                # Dashboard principal (integrado)
├── styles/
│   ├── components/
│   │   ├── streamlit-iframe.css    # Estilos do iframe
│   │   └── streamlit-dashboard.css # Estilos do dashboard
│   └── index.css                   # Importações centralizadas
```

## Configurações do Iframe

### 1. Permissões

```html
allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope;
picture-in-picture"
```

### 2. Sandbox

```html
sandbox="allow-same-origin allow-scripts allow-forms allow-downloads"
```

### 3. Dimensões

```css
.streamlit-iframe {
  width: 100%;
  height: 100%;
  border: none;
  border-radius: var(--border-radius-lg);
}
```

## Tratamento de Erros

### 1. Streamlit Não Rodando

```jsx
if (isError) {
  return (
    <div className="streamlit-error">
      <h3>🚀 Dashboard Streamlit Não Encontrado</h3>
      <div className="error-instructions">
        <h4>Para iniciar o Streamlit:</h4>
        <ol>
          <li>Abra um terminal na pasta do projeto</li>
          <li>Execute: cd codigofonte/backend/DASHBOARD</li>
          <li>Execute: streamlit run dash_projeto_dover.py</li>
          <li>Aguarde o Streamlit iniciar na porta 8501</li>
        </ol>
      </div>
      <button onClick={retryConnection}>🔄 Tentar Novamente</button>
    </div>
  );
}
```

### 2. Problemas de CORS

- Usa `mode: 'no-cors'` para verificação de status
- Iframe funciona mesmo com restrições de CORS
- Fallback para instruções manuais

## Responsividade

### 1. Desktop

- Iframe ocupa toda a área disponível
- Header e footer com informações
- Status indicator visível

### 2. Mobile

```css
@media (max-width: 768px) {
  .streamlit-iframe-container {
    height: calc(100vh - 60px);
  }

  .streamlit-header h2 {
    font-size: 1.5rem;
  }

  .streamlit-info {
    flex-direction: column;
    text-align: center;
  }
}
```

### 3. Tablet

- Layout adaptativo
- Elementos redimensionados
- Navegação otimizada

## Vantagens da Solução

### 1. Integração Seamless

- ✅ Dashboard Streamlit aparece como parte nativa do React
- ✅ Navegação unificada
- ✅ Experiência de usuário consistente

### 2. Manutenção Independente

- ✅ Streamlit pode ser atualizado independentemente
- ✅ React mantém sua estrutura
- ✅ Desenvolvimento paralelo possível

### 3. Performance

- ✅ Carregamento sob demanda
- ✅ Iframe isolado não afeta performance do React
- ✅ Cache do navegador otimizado

### 4. Flexibilidade

- ✅ Fácil de substituir por outros dashboards
- ✅ Configurações personalizáveis
- ✅ Extensível para múltiplos dashboards

## Troubleshooting

### 1. Iframe não carrega

**Problema**: Tela branca ou erro de carregamento
**Solução**:

```bash
# Verificar se Streamlit está rodando
curl http://localhost:8501

# Reiniciar Streamlit
streamlit run dash_projeto_dover.py --server.port 8501
```

### 2. Problemas de CORS

**Problema**: Erro de política de CORS
**Solução**:

```bash
# Iniciar Streamlit com configurações de CORS
streamlit run dash_projeto_dover.py --server.enableCORS false --server.enableXsrfProtection false
```

### 3. Layout quebrado

**Problema**: Iframe não se ajusta corretamente
**Solução**:

- Verificar CSS do container pai
- Ajustar altura do iframe
- Verificar responsividade

### 4. Performance lenta

**Problema**: Carregamento lento do dashboard
**Solução**:

- Otimizar dados no Streamlit
- Usar cache do Streamlit
- Implementar lazy loading

## Próximos Passos

### 1. Melhorias Planejadas

- [ ] Comunicação bidirecional React ↔ Streamlit
- [ ] Sincronização de filtros
- [ ] Temas compartilhados
- [ ] SSO integrado

### 2. Funcionalidades Avançadas

- [ ] Múltiplos dashboards em abas
- [ ] Redimensionamento dinâmico
- [ ] Modo fullscreen
- [ ] Exportação de dados

### 3. Monitoramento

- [ ] Health check automático
- [ ] Métricas de performance
- [ ] Logs de erro
- [ ] Alertas de indisponibilidade

## Conclusão

A integração via iframe permite que o dashboard Streamlit seja incorporado de forma nativa na aplicação React, mantendo a independência de desenvolvimento e oferecendo uma experiência de usuário unificada. A solução é robusta, responsiva e facilmente extensível para futuras necessidades.
