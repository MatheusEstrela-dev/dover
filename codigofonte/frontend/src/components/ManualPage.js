import React, { useState } from 'react';
import './Manual.css';

const manualSections = [
  {
    id: 'intro',
    title: 'Introdução e Navegação',
    content: (
      <>
        <p>Bem-vindo ao Manual do Sistema DOVER! Este guia foi feito para ajudar você a entender e utilizar todas as funcionalidades da plataforma.</p>
        <p>A navegação principal é feita pela <strong>barra lateral esquerda</strong>. Clique em qualquer um dos ícones para acessar os módulos:</p>
        <ul>
          <li><strong>Performance:</strong> Seu dashboard de análise.</li>
          <li><strong>Rotas:</strong> Gerenciamento de entregas.</li>
          <li><strong>Produtos:</strong> Catálogo geral de produtos.</li>
          <li><strong>Pedidos:</strong> Gerenciamento de vendas.</li>
          <li><strong>Lojas:</strong> Gerenciamento das suas lojas.</li>
          <li><strong>Estoque:</strong> Controle de inventário.</li>
          <li><strong>RH:</strong> Gerenciamento de usuários do sistema.</li>
        </ul>
      </>
    )
  },
  {
    id: 'performance',
    title: 'Dashboard de Performance',
    content: (
      <>
        <p>O dashboard de <strong>Performance</strong> é sua central de análise de dados. Ele extrai informações do seu banco de dados (MongoDB) para fornecer insights.</p>
        <p>Nesta tela, você pode:</p>
        <ul>
          <li>Ver métricas principais, como <strong>Total de Produtos</strong> e <strong>Valor Total do Estoque</strong>.</li>
          <li>Analisar uma <strong>Tabela de Dados Detalhados</strong> com todos os produtos.</li>
          <li>Visualizar gráficos, como a <strong>Distribuição da Quantidade de Produtos</strong>, para entender seu inventário.</li>
        </ul>
      </>
    )
  },
  {
    id: 'produtos',
    title: 'Módulos: Produtos e Estoque',
    content: (
      <>
        <p>Você possui dois módulos para gerenciar produtos, cada um com um foco diferente:</p>
        
        <h3>Catálogo de Produtos</h3>
        <p>Esta tela é o seu catálogo mestre. Use-a para gerenciar as informações principais dos produtos.</p>
        <ul>
          <li>Clique em <strong>"Novo Produto"</strong> para adicionar um item ao catálogo.</li>
          <li>Use os botões <strong>"Ver Detalhes"</strong>, <strong>"Editar"</strong> e <strong>"Excluir"</strong> em cada card para gerenciar produtos existentes.</li>
          <li>Exporte sua lista completa clicando em <strong>"Exportar"</strong>.</li>
        </ul>

        <h3>Controle de Estoque</h3>
        <p>Esta tela é focada na <strong>gestão de inventário</strong>.</p>
        <ul>
          <li>Visualize estatísticas rápidas: <strong>Total de Produtos</strong>, <strong>Unidades em Estoque</strong>, <strong>Estoque Baixo</strong> (alerta) e <strong>Esgotados</strong>.</li>
          <li>Use a <strong>Busca</strong> e os filtros de <strong>Categoria</strong> e <strong>Estoque</strong> (Baixo, Médio, Alto) para encontrar itens rapidamente.</li>
        </ul>
      </>
    )
  },
  {
    id: 'pedidos',
    title: 'Gerenciamento de Pedidos',
    content: (
      <>
        <p>A tela de <strong>Pedidos</strong> centraliza todas as vendas do sistema.</p>
        <p>Aqui você pode:</p>
        <ul>
          <li>Ver todos os pedidos em cards, cada um com seu status (Ex: <strong>Pendente</strong>, <strong>Danificado</strong>, <strong>Concluído</strong>).</li>
          <li>Filtrar pedidos por <strong>Status</strong>.</li>
          <li>Visualizar os produtos dentro de cada pedido.</li>
          <li>Usar as ações <strong>"Ver Detalhes"</strong>, <strong>"Editar Status"</strong> e <strong>"Cancelar"</strong> para gerenciar o ciclo de vida do pedido.</li>
        </ul>
      </>
    )
  },
  {
    id: 'rotas',
    title: 'Rotas de Entrega',
    content: (
      <>
        <p>O módulo de <strong>Rotas</strong> organiza a logística de entrega dos seus pedidos.</p>
        <p>O sistema agrupa pedidos por localização (ex: "São Paulo") para criar uma rota de entrega.</p>
        <ul>
          <li>Visualize rotas e seu status (ex: <strong>Planejada</strong>).</li>
          <li>Veja quantos pedidos e qual o valor total de cada rota.</li>
          <li>Clique em <strong>"Ver Detalhes"</strong> para ver os pedidos específicos (ORD-XXXX) incluídos na rota.</li>
          <li>Inicie uma rota para movê-la para o status "Em Andamento".</li>
        </ul>
      </>
    )
  },
  {
    id: 'lojas',
    title: 'Gerenciamento de Lojas',
    content: (
      <>
        <p>A tela <strong>Gerir Lojas</strong> é onde você cadastra e gerencia suas unidades físicas ou centros de distribuição.</p>
        <ul>
          <li>Clique em <strong>"+ Adicionar Loja"</strong> para cadastrar uma nova unidade.</li>
          <li>Cada loja cadastrada é exibida em um card, mostrando seu <strong>Endereço</strong>, <strong>Cidade</strong> e <strong>CEP</strong>.</li>
          <li>Você pode <strong>Editar</strong> ou <strong>Excluir</strong> uma loja existente usando os ícones no card.</li>
        </ul>
      </>
    )
  },
  {
    id: 'rh',
    title: 'Recursos Humanos (RH)',
    content: (
      <>
        <p>O módulo de <strong>RH</strong> é onde você gerencia os usuários que têm acesso a este painel de controle.</p>
        <p>Funcionalidades:</p>
        <ul>
          <li>Clique em <strong>"Recarregar Usuários"</strong> para atualizar a lista.</li>
          <li>A <strong>tabela de Usuários Cadastrados</strong> exibe todos os usuários, seus e-mails e status.</li>
          <li>Use as ações <strong>"Ver Detalhes"</strong>, <strong>"Editar"</strong> e <strong>"Desativar"</strong> para gerenciar o acesso de cada usuário.</li>
        </ul>
      </>
    )
  },
];


const ManualPage = () => {
  const [openSection, setOpenSection] = useState(manualSections[0].id); // Começa com a primeira aberta

  const toggleSection = (id) => {
    if (openSection === id) {
      setOpenSection(null); // Fecha se já estiver aberta
    } else {
      setOpenSection(id); // Abre a nova seção
    }
  };

  return (
    <div className="manual-page">
      <div className="page-header">
        <h1 className="page-title">📖 Manual do Sistema</h1>
        <p className="page-subtitle">Bem-vindo! Aqui você encontra guias sobre como usar cada módulo.</p>
      </div>

      <div className="accordion">
        {manualSections.map((section) => (
          <div className="accordion-item" key={section.id}>
            <button
              className="accordion-header"
              onClick={() => toggleSection(section.id)}
              aria-expanded={openSection === section.id}
            >
              <span>{section.title}</span>
              <span className="accordion-icon">
                {openSection === section.id ? '−' : '+'}
              </span>
            </button>
            
            {/* Usamos 'hidden' para manter o conteúdo no DOM (melhor para acessibilidade)
              e CSS para controlar a animação de 'max-height'.
            */}
            <div 
              className={`accordion-content ${openSection === section.id ? 'open' : ''}`}
              aria-hidden={openSection !== section.id}
            >
              <div className="accordion-content-inner">
                {section.content}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ManualPage;