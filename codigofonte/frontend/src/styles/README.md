# Estrutura de Estilos CSS Modular

## Visão Geral

Esta estrutura de estilos foi criada seguindo os princípios SOLID e DRY, organizando o CSS em módulos reutilizáveis e escaláveis.

## Estrutura de Pastas

```
src/styles/
├── index.css                 # Arquivo principal que importa todos os módulos
├── base/                     # Estilos base e fundamentais
│   ├── reset.css            # Reset CSS básico
│   └── variables.css        # Variáveis CSS globais
├── components/               # Estilos específicos de componentes
│   ├── streamlit-dashboard.css
│   ├── loading.css
│   ├── error.css
│   ├── cards.css
│   └── buttons.css
├── layout/                   # Estilos de layout e responsividade
│   └── responsive.css
└── README.md                 # Esta documentação
```

## Princípios Aplicados

### 1. Single Responsibility Principle (SRP)
- Cada arquivo CSS tem uma responsabilidade específica
- `loading.css` - apenas estilos de loading
- `error.css` - apenas estilos de erro
- `cards.css` - apenas estilos de cards

### 2. Open/Closed Principle (OCP)
- Estrutura extensível sem modificação
- Novos componentes podem ser adicionados facilmente
- Variáveis CSS permitem customização

### 3. DRY (Don't Repeat Yourself)
- Variáveis CSS centralizadas
- Classes utilitárias reutilizáveis
- Padrões consistentes

## Variáveis CSS

### Cores
```css
:root {
  --primary-color: #3498db;
  --secondary-color: #2c3e50;
  --success-color: #27ae60;
  --warning-color: #f39c12;
  --danger-color: #e74c3c;
  --info-color: #17a2b8;
}
```

### Espaçamentos
```css
:root {
  --spacing-xs: 0.25rem;
  --spacing-sm: 0.5rem;
  --spacing-md: 1rem;
  --spacing-lg: 1.5rem;
  --spacing-xl: 2rem;
  --spacing-xxl: 3rem;
}
```

### Bordas
```css
:root {
  --border-radius-sm: 0.25rem;
  --border-radius-md: 0.5rem;
  --border-radius-lg: 0.75rem;
  --border-radius-xl: 1rem;
  --border-radius-xxl: 1.5rem;
}
```

## Componentes

### 1. StreamlitDashboard
- Estilos específicos para o dashboard Streamlit
- Gradientes e efeitos visuais
- Layout responsivo

### 2. Loading
- Estados de carregamento
- Animações de spinner
- Skeleton loading

### 3. Error
- Estados de erro
- Mensagens de erro
- Botões de retry

### 4. Cards
- Componentes de card reutilizáveis
- Métricas e indicadores
- Status e progresso

### 5. Buttons
- Botões com variantes
- Estados hover/active
- Tamanhos diferentes

## Responsividade

### Breakpoints
```css
/* Mobile First */
@media (max-width: 575.98px) { /* Extra small */ }
@media (min-width: 576px) { /* Small */ }
@media (min-width: 768px) { /* Medium */ }
@media (min-width: 992px) { /* Large */ }
@media (min-width: 1200px) { /* Extra large */ }
```

### Grid System
- Grid responsivo com CSS Grid
- Classes utilitárias
- Flexbox para layouts flexíveis

## Como Usar

### 1. Importar no Componente
```javascript
import '../styles/index.css';
```

### 2. Usar Classes CSS
```jsx
<div className="card metric-card">
  <div className="metric-value">100</div>
  <div className="metric-label">Total</div>
</div>
```

### 3. Usar Variáveis CSS
```css
.custom-component {
  background: var(--primary-color);
  padding: var(--spacing-md);
  border-radius: var(--border-radius-lg);
}
```

## Extensibilidade

### Adicionar Novo Componente
1. Criar arquivo em `components/nome-componente.css`
2. Importar no `index.css`
3. Usar classes no componente React

### Adicionar Nova Variável
1. Adicionar em `base/variables.css`
2. Usar em todo o projeto
3. Manter consistência

### Adicionar Novo Layout
1. Criar arquivo em `layout/nome-layout.css`
2. Importar no `index.css`
3. Aplicar classes necessárias

## Performance

### Otimizações
- CSS modular reduz tamanho do bundle
- Variáveis CSS melhoram performance
- Classes utilitárias evitam duplicação

### Boas Práticas
- Use variáveis CSS para valores repetidos
- Evite seletores muito específicos
- Mantenha especificidade baixa
- Use CSS Grid e Flexbox

## Manutenibilidade

### Estrutura Clara
- Separação por responsabilidade
- Nomenclatura consistente
- Documentação atualizada

### Padrões Consistentes
- Nomenclatura BEM para classes
- Variáveis CSS para valores
- Estrutura modular

## Exemplos de Uso

### Card de Métrica
```jsx
<div className="card metric-card">
  <div className="metric-icon">📊</div>
  <div className="metric-content">
    <div className="metric-title">Vendas</div>
    <div className="metric-value">1,234</div>
    <div className="metric-subtitle">+5% vs anterior</div>
  </div>
</div>
```

### Botão com Ícone
```jsx
<button className="btn btn-primary btn-icon">
  <span>➕</span>
</button>
```

### Estado de Loading
```jsx
<div className="loading">
  <div className="spinner"></div>
  <p className="loading-text">Carregando...</p>
</div>
```

## Troubleshooting

### Problemas Comuns
1. **Estilos não aplicados**: Verificar import do `index.css`
2. **Variáveis não funcionam**: Verificar se estão definidas em `variables.css`
3. **Responsividade quebrada**: Verificar breakpoints em `responsive.css`

### Debug
1. Usar DevTools para inspecionar estilos
2. Verificar especificidade CSS
3. Confirmar importação dos módulos
