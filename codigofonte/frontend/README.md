# Dover Frontend

Frontend React moderno para o sistema Dover, baseado no design de referência com dashboard de performance e gestão de pedidos.

## 🚀 Tecnologias Utilizadas

- **React 18.2.0** - Biblioteca principal
- **React Router DOM** - Navegação entre páginas
- **Apollo Client** - Cliente GraphQL para integração com backend
- **Material-UI** - Componentes de interface
- **Recharts** - Gráficos e visualizações
- **Axios** - Cliente HTTP
- **Date-fns** - Manipulação de datas

## 📱 Funcionalidades Implementadas

### ✅ Dashboard de Performance

- KPIs em tempo real (Taxa de Aceite, Eficiência, Tempo de Entrega, Qualidade, Receita)
- Cards de resumo com métricas e progresso
- Design responsivo e moderno
- Indicadores visuais de performance

### ✅ Gestão de Pedidos

- Listagem completa de pedidos
- Sistema de busca por nome, categoria ou status
- Visualização detalhada de cada pedido
- Status colorido (Pago, Pendente, Cancelado)

### ✅ Navegação Lateral

- Menu principal com todas as seções
- Navegação para Dover com páginas específicas
- Seção de suporte com manual e ajuda
- Indicadores visuais (Live, FAQ)
- Design inspirado no modelo de referência

### ✅ Layout Responsivo

- Design adaptável para diferentes tamanhos de tela
- Sidebar fixa com scroll personalizado
- Animações suaves e transições
- Cores e tipografia consistentes

## 🏗️ Estrutura do Projeto

```
src/
├── components/
│   ├── Dashboard.js      # Dashboard principal com KPIs
│   ├── Layout.js         # Layout base com sidebar
│   ├── OrdersPage.js     # Página de gestão de pedidos
│   ├── Sidebar.js        # Navegação lateral
│   └── index.js          # Exportações centralizadas
├── services/
│   └── graphql.js        # Configuração Apollo Client e queries
├── App.js                # Componente principal com rotas
├── App.css               # Estilos principais
├── index.css             # Estilos globais
└── index.js              # Ponto de entrada da aplicação
```

## 🎨 Design System

### Cores Principais

- **Primary**: `#3498db` (Azul Dover)
- **Success**: `#27ae60` (Verde)
- **Warning**: `#f39c12` (Laranja)
- **Danger**: `#e74c3c` (Vermelho)
- **Dark**: `#2c3e50` (Azul Escuro)
- **Light**: `#ecf0f1` (Cinza Claro)

### Tipografia

- **Font Family**: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
- **Títulos**: 28px, peso 600
- **Subtítulos**: 16px, peso normal
- **Texto**: 14px, peso normal

## 🔌 Integração com Backend

O frontend está configurado para se conectar com a API GraphQL do backend Dover:

- **Endpoint**: `http://localhost:8000/graphql`
- **Queries**: Pedidos, Usuários, Produtos
- **Mutations**: Criar, Atualizar, Deletar pedidos
- **Real-time**: Configurado para buscar dados atualizados

## 📋 Páginas Disponíveis

### Implementadas

- `/` - Dashboard de Performance
- `/performance` - Dashboard de Performance (mesma página)
- `/pedidos` - Gestão de Pedidos
- `/inicio` - Dashboard Dover

### Em Desenvolvimento

- `/rotas` - Gestão de Rotas
- `/transportes` - Controle de Transportadoras
- `/cargas` - Gerenciamento de Cargas
- `/analytics` - Análises de Dados
- `/relatorios` - Relatórios Detalhados
- `/lojas` - Gestão de Lojas
- `/estoque` - Controle de Estoque
- `/powerbi` - Dashboards Power BI
- `/rh` - Recursos Humanos

## 🚀 Como Executar

1. **Instalar dependências**:

```bash
cd codigofonte/frontend
npm install
```

2. **Iniciar o servidor de desenvolvimento**:

```bash
npm start
```

3. **Acessar a aplicação**:

```
http://localhost:3000
```

## 🔧 Scripts Disponíveis

- `npm start` - Inicia o servidor de desenvolvimento
- `npm build` - Gera build de produção
- `npm test` - Executa testes
- `npm eject` - Ejeta configurações (não recomendado)

## 📱 Responsividade

O frontend foi desenvolvido com design responsivo:

- **Desktop**: Layout completo com sidebar fixa
- **Tablet**: Layout adaptado com navegação otimizada
- **Mobile**: Sidebar em modo overlay, cards empilhados

## 🎯 Próximos Passos

1. **Integração Real**: Conectar com dados reais do backend
2. **Autenticação**: Implementar sistema de login/logout
3. **Filtros Avançados**: Adicionar filtros por data, status, etc.
4. **Gráficos**: Implementar gráficos interativos com Recharts
5. **Notificações**: Sistema de notificações em tempo real
6. **Temas**: Suporte a tema claro/escuro
7. **PWA**: Transformar em Progressive Web App

## 🤝 Contribuição

Para contribuir com o projeto:

1. Fork o repositório
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

---

**Desenvolvido com ❤️ para o projeto Dover**

