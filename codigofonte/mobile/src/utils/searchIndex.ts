/**
 * Sistema de Indexação Inteligente
 * Indexa todos os elementos do app para busca otimizada
 */

export interface IndexedItem {
  id: string;
  name: string;
  description: string;
  category: string;
  type: 'screen' | 'component' | 'feature' | 'data';
  filePath?: string;
  keywords: string[];
  synonyms: string[];
  tags: string[];
  relatedItems?: string[];
}

/**
 * Índice completo de todas as telas do app
 */
export const screensIndex: IndexedItem[] = [
  {
    id: 'dashboard',
    name: 'Dashboard',
    description: 'Tela principal com blocos de dados, estatísticas e métricas do sistema',
    category: 'Telas Principais',
    type: 'screen',
    filePath: 'src/screens/DashboardScreen.tsx',
    keywords: ['dashboard', 'home', 'início', 'principal', 'central', 'main', 'painel', 'painel de controle'],
    synonyms: ['painel', 'início', 'home', 'principal'],
    tags: ['dados', 'blocos', 'mongodb', 'estatísticas', 'relatórios', 'métricas', 'kpi', 'indicadores'],
    relatedItems: ['relatórios', 'gráficos', 'estatísticas']
  },
  {
    id: 'auth',
    name: 'Autenticação',
    description: 'Tela de login e cadastro com suporte a OAuth e biometria',
    category: 'Autenticação',
    type: 'screen',
    filePath: 'src/screens/AuthScreen.tsx',
    keywords: ['autenticação', 'login', 'cadastro', 'registro', 'entrar', 'acesso', 'sessão'],
    synonyms: ['login', 'entrar', 'acesso', 'sessão'],
    tags: ['usuário', 'senha', 'password', 'oauth', 'google', 'facebook', 'biometria', 'segurança', 'token', 'jwt'],
    relatedItems: ['usuários', 'perfil', 'preferências']
  },
  {
    id: 'login',
    name: 'Login',
    description: 'Tela de login com autenticação OAuth e biometria',
    category: 'Autenticação',
    type: 'screen',
    filePath: 'src/screens/LoginScreen.tsx',
    keywords: ['login', 'entrar', 'acesso', 'autenticação', 'sessão'],
    synonyms: ['entrar', 'acesso', 'sessão'],
    tags: ['usuário', 'senha', 'oauth', 'biometria', 'segurança'],
    relatedItems: ['autenticação', 'usuários']
  },
  {
    id: 'users',
    name: 'Usuários',
    description: 'Lista e gerenciamento completo de usuários com CRUD',
    category: 'Gestão',
    type: 'screen',
    filePath: 'src/screens/UsersScreen.tsx',
    keywords: ['usuários', 'users', 'usuário', 'pessoas', 'clientes', 'membros', 'contas'],
    synonyms: ['users', 'pessoas', 'clientes', 'membros'],
    tags: ['lista', 'grid', 'perfil', 'roles', 'cadastro', 'editar', 'deletar', 'crud'],
    relatedItems: ['perfil', 'autenticação', 'preferências']
  },
  {
    id: 'products',
    name: 'Produtos',
    description: 'CRUD completo de produtos com controle de estoque e categorias',
    category: 'Gestão',
    type: 'screen',
    filePath: 'src/screens/ProductsScreen.tsx',
    keywords: ['produtos', 'products', 'produto', 'mercadoria', 'items', 'itens'],
    synonyms: ['products', 'mercadoria', 'items', 'itens'],
    tags: ['crud', 'estoque', 'categoria', 'preço', 'inventário', 'quantidade', 'stock', 'criar', 'editar', 'deletar'],
    relatedItems: ['estoque', 'pedidos', 'categorias']
  },
  {
    id: 'orders',
    name: 'Pedidos',
    description: 'Lista completa de pedidos com status, valores e gestão de entregas',
    category: 'Gestão',
    type: 'screen',
    filePath: 'src/screens/OrdersScreen.tsx',
    keywords: ['pedidos', 'orders', 'pedido', 'ordens', 'compras', 'vendas', 'transações'],
    synonyms: ['orders', 'ordens', 'compras', 'vendas'],
    tags: ['status', 'valor', 'cliente', 'entrega', 'endereço', 'itens', 'faturas', 'notas', 'financeiro'],
    relatedItems: ['produtos', 'usuários', 'lojas']
  },
  {
    id: 'stores',
    name: 'Lojas',
    description: 'Gerenciamento de lojas com mapas, endereços e localização geográfica',
    category: 'Gestão',
    type: 'screen',
    filePath: 'src/screens/StoreScreen.tsx',
    keywords: ['lojas', 'stores', 'loja', 'filiais', 'pontos', 'vendas', 'comercial'],
    synonyms: ['stores', 'filiais', 'pontos', 'vendas'],
    tags: ['mapas', 'endereço', 'cidade', 'estado', 'rua', 'localização', 'geografia', 'coordenadas', 'latitude', 'longitude'],
    relatedItems: ['pedidos', 'mapas']
  },
  {
    id: 'stock',
    name: 'Estoque',
    description: 'Controle completo de estoque com ajustes, entradas e saídas',
    category: 'Gestão',
    type: 'screen',
    filePath: 'src/screens/StockScreen.tsx',
    keywords: ['estoque', 'stock', 'inventário', 'controle', 'quantidade'],
    synonyms: ['stock', 'inventário', 'controle'],
    tags: ['ajuste', 'entrada', 'saída', 'movimentação', 'saldo', 'disponível', 'reserva', 'bloqueio'],
    relatedItems: ['produtos', 'ajustes']
  },
  {
    id: 'streamlit',
    name: 'Relatórios',
    description: 'Dashboard com gráficos interativos, dados e visualizações avançadas',
    category: 'Relatórios',
    type: 'screen',
    filePath: 'src/screens/StreamlitScreen.tsx',
    keywords: ['relatórios', 'reports', 'relatório', 'gráficos', 'charts', 'dados', 'analytics'],
    synonyms: ['reports', 'gráficos', 'charts', 'analytics'],
    tags: ['visualização', 'barras', 'pizza', 'linha', 'métricas', 'kpi', 'indicadores', 'performance', 'estatísticas'],
    relatedItems: ['dashboard', 'gráficos']
  },
  {
    id: 'profile',
    name: 'Perfil',
    description: 'Tela principal do perfil do usuário com acesso a todas as configurações e opções da conta',
    category: 'Usuário',
    type: 'screen',
    filePath: 'src/screens/ProfileScreen.tsx',
    keywords: ['perfil', 'profile', 'usuário', 'conta', 'configurações', 'menu', 'opções', 'avatar', 'logout', 'sair'],
    synonyms: ['profile', 'conta', 'configurações', 'menu'],
    tags: ['usuário', 'configurações', 'logout', 'sair', 'preferências', 'settings', 'opções', 'ajustes', 'personalização', 'avatar', 'detalhes', 'assinatura', 'sobre'],
    relatedItems: ['usuários', 'preferências', 'account-details', 'subscription', 'about', 'manual']
  },
  {
    id: 'preferences',
    name: 'Preferências',
    description: 'Configurações completas de tema claro/escuro, idioma, biometria, exportação de dados e exclusão de conta',
    category: 'Usuário',
    type: 'screen',
    filePath: 'src/screens/PreferencesScreen.tsx',
    keywords: ['preferências', 'preferences', 'configurações', 'settings', 'opções', 'ajustes', 'tema', 'idioma', 'biometria', 'exportar', 'excluir conta'],
    synonyms: ['preferences', 'configurações', 'settings', 'opções', 'ajustes'],
    tags: ['tema', 'claro', 'escuro', 'dark', 'light', 'idioma', 'português', 'inglês', 'portuguese', 'english', 'exportar', 'export', 'dados', 'json', 'biometria', 'biometrics', 'face id', 'touch id', 'excluir', 'delete', 'conta', 'account', 'notificações', 'notifications'],
    relatedItems: ['perfil', 'tema', 'account-details']
  },
  {
    id: 'subscription',
    name: 'Assinatura',
    description: 'Gerenciamento completo de planos de assinatura SaaS, métodos de pagamento, boleto bancário e QR code',
    category: 'Financeiro',
    type: 'screen',
    filePath: 'src/screens/SubscriptionScreen.tsx',
    keywords: ['assinatura', 'subscription', 'plano', 'planos', 'pagamento', 'boleto', 'cartão', 'card', 'qr code', 'saas', 'valor', 'preço'],
    synonyms: ['subscription', 'plano', 'pagamento', 'boleto'],
    tags: ['saas', 'valor', 'preço', 'price', 'pagamento', 'payment', 'boleto', 'bank slip', 'qr code', 'linha digitável', 'cartão de crédito', 'credit card', 'débito', 'debit', 'pix', 'planos', 'basica', 'pro', 'premium'],
    relatedItems: ['financeiro', 'perfil']
  },
  {
    id: 'terms',
    name: 'Termos de Uso',
    description: 'Termos de uso e política de privacidade unificados do aplicativo com seções expansíveis',
    category: 'Legal',
    type: 'screen',
    filePath: 'src/screens/TermsScreen.tsx',
    keywords: ['termos', 'terms', 'uso', 'privacidade', 'política', 'legal', 'contrato', 'aceitação', 'concordância'],
    synonyms: ['terms', 'uso', 'privacidade', 'política'],
    tags: ['legal', 'contrato', 'contract', 'aceitação', 'acceptance', 'concordância', 'agreement', 'política de privacidade', 'privacy policy', 'lgpd'],
    relatedItems: ['privacidade', 'manual']
  },
  {
    id: 'manual',
    name: 'Manual',
    description: 'Manual completo do usuário com instruções detalhadas, guias e tutoriais sobre como usar o aplicativo',
    category: 'Ajuda',
    type: 'screen',
    filePath: 'src/screens/ManualScreen.tsx',
    keywords: ['manual', 'ajuda', 'help', 'instruções', 'guia', 'tutorial', 'como usar', 'documentação', 'privacy', 'privacidade'],
    synonyms: ['ajuda', 'help', 'instruções', 'guia', 'tutorial'],
    tags: ['tutorial', 'guia', 'guide', 'como usar', 'how to', 'documentação', 'documentation', 'instruções', 'instructions', 'privacy', 'privacidade'],
    relatedItems: ['sobre', 'terms']
  },
  {
    id: 'about',
    name: 'Sobre',
    description: 'Informações sobre o aplicativo, versão, desenvolvedores e detalhes técnicos',
    category: 'Ajuda',
    type: 'screen',
    filePath: 'src/screens/AboutScreen.tsx',
    keywords: ['sobre', 'about', 'informações', 'versão', 'version', 'app', 'aplicativo', 'desenvolvedores', 'developers'],
    synonyms: ['about', 'informações', 'versão'],
    tags: ['versão', 'version', 'app', 'aplicativo', 'application', 'informações', 'information', 'desenvolvedores', 'developers', 'equipe', 'team'],
    relatedItems: ['manual', 'perfil']
  },
  {
    id: 'account-details',
    name: 'Detalhes da Conta',
    description: 'Visualização completa dos detalhes da conta do usuário, informações pessoais, estatísticas e histórico',
    category: 'Usuário',
    type: 'screen',
    filePath: 'src/screens/AccountDetailsScreen.tsx',
    keywords: ['conta', 'account', 'detalhes', 'details', 'informações', 'information', 'dados', 'data', 'usuário', 'user', 'perfil', 'profile'],
    synonyms: ['account', 'detalhes', 'details', 'informações'],
    tags: ['informações', 'information', 'dados', 'data', 'usuário', 'user', 'perfil', 'profile', 'estatísticas', 'statistics', 'histórico', 'history', 'pedidos', 'orders', 'gastos', 'spending'],
    relatedItems: ['perfil', 'usuários', 'preferences']
  },
  {
    id: 'privacy',
    name: 'Privacidade',
    description: 'Política de privacidade e termos de uso do aplicativo',
    category: 'Legal',
    type: 'screen',
    filePath: 'src/screens/TermsScreen.tsx',
    keywords: ['privacidade', 'privacy', 'política', 'policy', 'termos', 'terms', 'legal', 'lgpd'],
    synonyms: ['privacy', 'política', 'policy'],
    tags: ['legal', 'lgpd', 'política de privacidade', 'privacy policy', 'proteção de dados', 'data protection'],
    relatedItems: ['terms', 'manual']
  }
];

/**
 * Índice completo de todos os componentes do app
 */
export const componentsIndex: IndexedItem[] = [
  {
    id: 'native-bar-chart',
    name: 'Gráfico de Barras',
    description: 'Componente de gráfico de barras nativo para visualização de dados',
    category: 'Componentes',
    type: 'component',
    filePath: 'src/components/NativeBarChart.tsx',
    keywords: ['gráfico', 'barras', 'bar chart', 'chart', 'dados', 'visualização'],
    synonyms: ['bar chart', 'chart', 'visualização'],
    tags: ['dados', 'visualização', 'analytics', 'métricas'],
    relatedItems: ['gráfico de pizza', 'gráfico de linha', 'relatórios']
  },
  {
    id: 'native-pie-chart',
    name: 'Gráfico de Pizza',
    description: 'Componente de gráfico de pizza nativo para visualização de dados',
    category: 'Componentes',
    type: 'component',
    filePath: 'src/components/NativePieChart.tsx',
    keywords: ['gráfico', 'pizza', 'pie chart', 'chart', 'dados', 'visualização'],
    synonyms: ['pie chart', 'chart', 'visualização'],
    tags: ['dados', 'visualização', 'analytics', 'métricas'],
    relatedItems: ['gráfico de barras', 'gráfico de linha', 'relatórios']
  },
  {
    id: 'native-line-chart',
    name: 'Gráfico de Linha',
    description: 'Componente de gráfico de linha nativo para visualização de dados',
    category: 'Componentes',
    type: 'component',
    filePath: 'src/components/NativeLineChart.tsx',
    keywords: ['gráfico', 'linha', 'line chart', 'chart', 'dados', 'visualização'],
    synonyms: ['line chart', 'chart', 'visualização'],
    tags: ['dados', 'visualização', 'analytics', 'métricas'],
    relatedItems: ['gráfico de barras', 'gráfico de pizza', 'relatórios']
  },
  {
    id: 'screen-header',
    name: 'Cabeçalho de Tela',
    description: 'Componente reutilizável de cabeçalho para telas',
    category: 'Componentes',
    type: 'component',
    filePath: 'src/components/ScreenHeader.tsx',
    keywords: ['cabeçalho', 'header', 'título', 'header component'],
    synonyms: ['header', 'título'],
    tags: ['ui', 'interface', 'componente'],
    relatedItems: []
  },
  {
    id: 'mini-map',
    name: 'Mini Mapa',
    description: 'Componente de mapa mini para exibição de localização',
    category: 'Componentes',
    type: 'component',
    filePath: 'src/components/MiniMap.tsx',
    keywords: ['mapa', 'map', 'localização', 'geografia', 'coordenadas'],
    synonyms: ['map', 'localização'],
    tags: ['geografia', 'coordenadas', 'latitude', 'longitude'],
    relatedItems: ['lojas']
  }
];

/**
 * Índice completo de todas as funcionalidades do app
 */
export const featuresIndex: IndexedItem[] = [
  {
    id: 'authentication',
    name: 'Sistema de Autenticação',
    description: 'Login, cadastro e gerenciamento de usuários com OAuth e biometria',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['autenticação', 'authentication', 'login', 'cadastro', 'oauth', 'biometria'],
    synonyms: ['authentication', 'login', 'cadastro'],
    tags: ['jwt', 'token', 'usuário', 'senha', 'password', 'acesso', 'entrar', 'conectar', 'sessão', 'segurança', 'google', 'facebook'],
    relatedItems: ['usuários', 'perfil']
  },
  {
    id: 'theming',
    name: 'Sistema de Temas',
    description: 'Tema claro e escuro com gradientes personalizados',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['tema', 'theme', 'claro', 'escuro', 'dark', 'light', 'gradiente'],
    synonyms: ['theme', 'claro', 'escuro'],
    tags: ['cores', 'personalização', 'ajustes', 'preferências', 'ui', 'interface'],
    relatedItems: ['preferências']
  },
  {
    id: 'crud',
    name: 'Operações CRUD',
    description: 'Create, Read, Update, Delete para produtos, estoque, usuários e pedidos',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['crud', 'criar', 'editar', 'deletar', 'listar', 'create', 'read', 'update', 'delete'],
    synonyms: ['create', 'read', 'update', 'delete'],
    tags: ['adicionar', 'remover', 'atualizar', 'modificar', 'consultar', 'buscar', 'filtrar', 'ordenar'],
    relatedItems: ['produtos', 'usuários', 'pedidos', 'estoque']
  },
  {
    id: 'charts',
    name: 'Gráficos Nativos',
    description: 'Visualização de dados com gráficos nativos (barras, pizza, linha)',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['gráficos', 'charts', 'visualização', 'dados', 'analytics'],
    synonyms: ['charts', 'visualização'],
    tags: ['métricas', 'barras', 'pizza', 'linha', 'performance', 'kpi', 'indicadores'],
    relatedItems: ['relatórios', 'dashboard']
  },
  {
    id: 'maps',
    name: 'Integração com Mapas',
    description: 'Mapas estáticos e interativos para lojas e localização',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['mapas', 'maps', 'localização', 'geografia', 'google maps'],
    synonyms: ['maps', 'localização'],
    tags: ['lojas', 'endereço', 'coordenadas', 'latitude', 'longitude'],
    relatedItems: ['lojas']
  },
  {
    id: 'search',
    name: 'Sistema de Busca',
    description: 'Busca global com indexação inteligente e sugestões em tempo real',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['busca', 'search', 'pesquisa', 'indexação', 'filtros'],
    synonyms: ['search', 'pesquisa'],
    tags: ['resultados', 'sugestões', 'autocomplete', 'global', 'sistema'],
    relatedItems: []
  },
  {
    id: 'navigation',
    name: 'Sistema de Navegação',
    description: 'Navegação por abas e telas com rotas customizadas',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['navegação', 'navigation', 'abas', 'tabs', 'menu', 'rotas'],
    synonyms: ['navigation', 'abas', 'menu'],
    tags: ['telas', 'rotas', 'navegar', 'menu'],
    relatedItems: []
  },
  {
    id: 'forms',
    name: 'Sistema de Formulários',
    description: 'Formulários para entrada de dados com validação',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['formulários', 'forms', 'inputs', 'campos', 'validação'],
    synonyms: ['forms', 'inputs'],
    tags: ['botões', 'submit', 'validação', 'entrada'],
    relatedItems: ['crud']
  },
  {
    id: 'tables',
    name: 'Sistema de Tabelas',
    description: 'Tabelas e listas para exibição de dados',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['tabelas', 'tables', 'listas', 'grid', 'cards'],
    synonyms: ['tables', 'listas'],
    tags: ['linhas', 'colunas', 'dados', 'exibição'],
    relatedItems: ['crud']
  },
  {
    id: 'modals',
    name: 'Sistema de Modais',
    description: 'Modais para diálogos, confirmações e formulários',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['modais', 'modals', 'diálogos', 'popups', 'alertas'],
    synonyms: ['modals', 'diálogos'],
    tags: ['confirmações', 'alertas', 'popups'],
    relatedItems: ['formulários']
  },
  {
    id: 'stock-control',
    name: 'Controle de Estoque',
    description: 'Sistema completo de controle de inventário com ajustes',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['estoque', 'stock', 'inventário', 'controle', 'quantidade'],
    synonyms: ['stock', 'inventário'],
    tags: ['ajuste', 'entrada', 'saída', 'movimentação', 'saldo', 'disponível'],
    relatedItems: ['produtos', 'estoque']
  },
  {
    id: 'reports',
    name: 'Sistema de Relatórios',
    description: 'Relatórios e análises de dados com gráficos e métricas',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['relatórios', 'reports', 'análises', 'dados', 'estatísticas'],
    synonyms: ['reports', 'análises'],
    tags: ['performance', 'kpi', 'indicadores', 'métricas', 'analytics'],
    relatedItems: ['gráficos', 'dashboard']
  },
  {
    id: 'biometrics',
    name: 'Autenticação Biométrica',
    description: 'Login seguro com impressão digital e reconhecimento facial',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['biometria', 'biometrics', 'impressão digital', 'face id', 'touch id'],
    synonyms: ['biometrics', 'impressão digital'],
    tags: ['segurança', 'autenticação', 'login', 'face id', 'touch id'],
    relatedItems: ['autenticação']
  },
  {
    id: 'export-data',
    name: 'Exportação de Dados',
    description: 'Exportar dados do usuário em formato JSON',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['exportar', 'export', 'dados', 'json', 'backup'],
    synonyms: ['export', 'backup'],
    tags: ['dados', 'json', 'arquivo', 'download'],
    relatedItems: ['preferências']
  },
  {
    id: 'logout',
    name: 'Logout',
    description: 'Sair da conta do usuário e encerrar sessão',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['logout', 'sair', 'sessão', 'session', 'desconectar', 'disconnect'],
    synonyms: ['sair', 'sessão', 'desconectar'],
    tags: ['sessão', 'session', 'conta', 'account', 'segurança', 'security'],
    relatedItems: ['perfil', 'autenticação']
  },
  {
    id: 'edit-profile',
    name: 'Editar Perfil',
    description: 'Editar informações do perfil do usuário',
    category: 'Funcionalidades',
    type: 'feature',
    keywords: ['editar', 'edit', 'perfil', 'profile', 'modificar', 'alterar'],
    synonyms: ['edit', 'modificar', 'alterar'],
    tags: ['perfil', 'profile', 'informações', 'information', 'dados', 'data'],
    relatedItems: ['perfil', 'account-details']
  }
];

/**
 * Índice global de todas as abas do perfil
 * Retorna todas as telas acessíveis através do menu do perfil
 */
export const profileTabsIndex: IndexedItem[] = [
  {
    id: 'profile',
    name: 'Perfil',
    description: 'Tela principal do perfil do usuário',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/ProfileScreen.tsx',
    keywords: ['perfil', 'profile', 'menu', 'configurações'],
    synonyms: ['profile', 'menu'],
    tags: ['perfil', 'menu', 'configurações'],
    relatedItems: ['account-details', 'preferences', 'subscription', 'manual', 'about']
  },
  {
    id: 'account-details',
    name: 'Detalhes da Conta',
    description: 'Visualizar detalhes completos da conta',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/AccountDetailsScreen.tsx',
    keywords: ['detalhes', 'conta', 'account', 'details'],
    synonyms: ['account', 'details'],
    tags: ['conta', 'detalhes', 'informações'],
    relatedItems: ['profile', 'preferences']
  },
  {
    id: 'preferences',
    name: 'Preferências',
    description: 'Configurar tema, idioma e preferências',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/PreferencesScreen.tsx',
    keywords: ['preferências', 'preferences', 'configurações', 'settings'],
    synonyms: ['preferences', 'settings'],
    tags: ['tema', 'idioma', 'biometria', 'exportar'],
    relatedItems: ['profile', 'account-details']
  },
  {
    id: 'subscription',
    name: 'Assinatura',
    description: 'Gerenciar planos e pagamentos',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/SubscriptionScreen.tsx',
    keywords: ['assinatura', 'subscription', 'plano', 'pagamento'],
    synonyms: ['subscription', 'plano'],
    tags: ['plano', 'pagamento', 'boleto', 'qr code'],
    relatedItems: ['profile']
  },
  {
    id: 'manual',
    name: 'Manual/Privacidade',
    description: 'Manual do usuário e política de privacidade',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/ManualScreen.tsx',
    keywords: ['manual', 'privacidade', 'privacy', 'ajuda', 'help'],
    synonyms: ['privacy', 'help'],
    tags: ['manual', 'privacidade', 'ajuda', 'tutorial'],
    relatedItems: ['profile', 'terms']
  },
  {
    id: 'about',
    name: 'Sobre',
    description: 'Informações sobre o aplicativo',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/AboutScreen.tsx',
    keywords: ['sobre', 'about', 'informações', 'versão'],
    synonyms: ['about', 'informações'],
    tags: ['versão', 'app', 'informações'],
    relatedItems: ['profile', 'manual']
  },
  {
    id: 'terms',
    name: 'Termos de Uso',
    description: 'Termos de uso e política de privacidade',
    category: 'Perfil',
    type: 'screen',
    filePath: 'src/screens/TermsScreen.tsx',
    keywords: ['termos', 'terms', 'uso', 'privacidade'],
    synonyms: ['terms', 'privacidade'],
    tags: ['legal', 'contrato', 'privacidade'],
    relatedItems: ['profile', 'manual']
  }
];

/**
 * Obtém todas as telas do perfil indexadas
 */
export const getProfileTabs = (): IndexedItem[] => {
  return profileTabsIndex;
};

/**
 * Busca inteligente com scoring avançado
 */
export const calculateRelevanceScore = (item: IndexedItem, query: string): number => {
  const queryLower = query.toLowerCase().trim();
  const queryWords = queryLower.split(/\s+/);
  let score = 0;

  // Match exato no nome (maior peso)
  if (item.name.toLowerCase() === queryLower) {
    score += 200;
  }

  // Match exato em sinônimos
  if (item.synonyms.some(syn => syn.toLowerCase() === queryLower)) {
    score += 150;
  }

  // Match no início do nome
  if (item.name.toLowerCase().startsWith(queryLower)) {
    score += 100;
  }

  // Match parcial no nome
  if (item.name.toLowerCase().includes(queryLower)) {
    score += 50;
  }

  // Match em palavras-chave principais
  const keywordMatches = item.keywords.filter(kw => 
    kw.toLowerCase().includes(queryLower) || queryWords.some(qw => kw.toLowerCase().includes(qw))
  ).length;
  score += keywordMatches * 30;

  // Match em tags
  const tagMatches = item.tags.filter(tag => 
    tag.toLowerCase().includes(queryLower) || queryWords.some(qw => tag.toLowerCase().includes(qw))
  ).length;
  score += tagMatches * 15;

  // Match na descrição
  if (item.description.toLowerCase().includes(queryLower)) {
    score += 20;
  }

  // Match parcial em palavras da descrição
  const descWords = item.description.toLowerCase().split(/\s+/);
  const descMatches = queryWords.filter(qw => 
    descWords.some(dw => dw.includes(qw))
  ).length;
  score += descMatches * 10;

  // Match na categoria
  if (item.category.toLowerCase().includes(queryLower)) {
    score += 25;
  }

  // Bonus para match em múltiplas palavras
  if (queryWords.length > 1) {
    const allMatches = [
      item.name.toLowerCase(),
      ...item.keywords.map(k => k.toLowerCase()),
      ...item.tags.map(t => t.toLowerCase()),
      item.description.toLowerCase()
    ].join(' ');
    
    const allWordsMatch = queryWords.every(qw => allMatches.includes(qw));
    if (allWordsMatch) {
      score += 40;
    }
  }

  return score;
};

/**
 * Busca fuzzy para encontrar correspondências mesmo com erros de digitação
 */
export const fuzzyMatch = (text: string, query: string): boolean => {
  const textLower = text.toLowerCase();
  const queryLower = query.toLowerCase();
  
  // Match exato
  if (textLower.includes(queryLower)) return true;
  
  // Match com caracteres faltando (fuzzy)
  let queryIndex = 0;
  for (let i = 0; i < textLower.length && queryIndex < queryLower.length; i++) {
    if (textLower[i] === queryLower[queryIndex]) {
      queryIndex++;
    }
  }
  
  // Se encontrou pelo menos 70% dos caracteres, considera match
  return queryIndex >= queryLower.length * 0.7;
};

/**
 * Obtém todos os itens indexados (escopo global)
 */
export const getAllIndexedItems = (): IndexedItem[] => {
  return [
    ...screensIndex,
    ...componentsIndex,
    ...featuresIndex,
    ...profileTabsIndex.filter(item => 
      // Evitar duplicatas - se já existe em screensIndex, não adicionar
      !screensIndex.some(screen => screen.id === item.id)
    )
  ];
};

/**
 * Busca inteligente em todos os índices
 */
export const searchIndexedItems = (query: string, limit: number = 50): IndexedItem[] => {
  if (!query.trim()) return [];

  const allItems = getAllIndexedItems();
  const queryLower = query.toLowerCase().trim();

  // Buscar e calcular scores
  const scoredItems = allItems
    .map(item => ({
      ...item,
      score: calculateRelevanceScore(item, queryLower),
      fuzzyMatch: fuzzyMatch(item.name, queryLower) || 
                  item.keywords.some(kw => fuzzyMatch(kw, queryLower)) ||
                  item.tags.some(tag => fuzzyMatch(tag, queryLower))
    }))
    .filter(item => item.score > 0 || item.fuzzyMatch)
    .sort((a, b) => {
      // Priorizar score maior
      if (b.score !== a.score) return b.score - a.score;
      // Se scores iguais, priorizar match exato no nome
      const aExact = a.name.toLowerCase().includes(queryLower);
      const bExact = b.name.toLowerCase().includes(queryLower);
      if (aExact !== bExact) return aExact ? -1 : 1;
      // Ordenar alfabeticamente
      return a.name.localeCompare(b.name);
    })
    .slice(0, limit);

  return scoredItems;
};

/**
 * Obtém sugestões inteligentes baseadas na query
 */
export const getSmartSuggestions = (query: string, limit: number = 8): string[] => {
  if (!query.trim()) return [];

  const allItems = getAllIndexedItems();
  const queryLower = query.toLowerCase().trim();
  const suggestions = new Set<string>();

  // Adicionar nomes que correspondem
  allItems.forEach(item => {
    if (item.name.toLowerCase().includes(queryLower)) {
      suggestions.add(item.name);
    }
    // Adicionar keywords que correspondem
    item.keywords.forEach(kw => {
      if (kw.toLowerCase().includes(queryLower)) {
        suggestions.add(kw);
      }
    });
    // Adicionar tags que correspondem
    item.tags.forEach(tag => {
      if (tag.toLowerCase().includes(queryLower)) {
        suggestions.add(tag);
      }
    });
  });

  return Array.from(suggestions).slice(0, limit);
};

