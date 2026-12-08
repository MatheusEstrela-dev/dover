import React, { useState } from 'react';
import './FAQPage.css';

const FAQPage = () => {
  const [openQuestion, setOpenQuestion] = useState(null);

  const faqItems = [
    // TERMOS DE USO - PRIMEIRO NO ACCORDION
    {
      id: 'termos',
      question: "📋 Termos de Uso",
      answer: (
        <div className="policy-content-inline">
          <h4>1. Aceitação dos Termos</h4>
          <p>
            Ao utilizar o sistema Dover ERP, você concorda com os termos e condições estabelecidos.
            Se você não concorda com qualquer parte destes termos, não deve utilizar o sistema.
          </p>

          <h4>2. Uso Permitido</h4>
          <p>O Dover ERP é destinado exclusivamente para fins de gestão empresarial, incluindo:</p>
          <ul>
            <li>Gerenciamento de pedidos e produtos</li>
            <li>Controle de estoque</li>
            <li>Gestão de lojas e rotas</li>
            <li>Análise de performance</li>
            <li>Gestão de recursos humanos</li>
          </ul>

          <h4>3. Responsabilidades do Usuário</h4>
          <p>O usuário se compromete a:</p>
          <ul>
            <li>Manter suas credenciais de acesso em sigilo</li>
            <li>Não compartilhar sua conta com terceiros</li>
            <li>Utilizar o sistema de forma ética e legal</li>
            <li>Reportar qualquer uso indevido ou vulnerabilidade</li>
          </ul>

          <h4>4. Limitação de Responsabilidade</h4>
          <p>
            O Dover ERP é fornecido "como está". Não garantimos que o sistema estará
            livre de erros ou interrupções. Não nos responsabilizamos por perdas de
            dados ou prejuízos decorrentes do uso do sistema.
          </p>

          <h4>5. Modificações dos Termos</h4>
          <p>
            Reservamo-nos o direito de modificar estes termos a qualquer momento.
            As alterações entrarão em vigor imediatamente após a publicação.
          </p>
        </div>
      ),
      isPolicy: true
    },
    // POLÍTICA DE PRIVACIDADE - SEGUNDO NO ACCORDION
    {
      id: 'privacidade',
      question: "🔒 Política de Privacidade",
      answer: (
        <div className="policy-content-inline">
          <h4>1. Coleta de Dados</h4>
          <p>Coletamos as seguintes informações:</p>
          <ul>
            <li><strong>Dados pessoais:</strong> nome, email, idade (opcional)</li>
            <li><strong>Dados de autenticação:</strong> username e senha (criptografada)</li>
            <li><strong>Dados de uso:</strong> logs de acesso, atividades no sistema</li>
            <li><strong>Dados empresariais:</strong> pedidos, produtos, estoque, lojas</li>
          </ul>

          <h4>2. Uso dos Dados</h4>
          <p>Utilizamos seus dados para:</p>
          <ul>
            <li>Autenticação e controle de acesso</li>
            <li>Personalização da experiência do usuário</li>
            <li>Análise de performance e métricas</li>
            <li>Melhorias no sistema</li>
            <li>Suporte técnico</li>
          </ul>

          <h4>3. Armazenamento e Segurança</h4>
          <p>Seus dados são armazenados em servidores seguros com criptografia. Implementamos as seguintes medidas de segurança:</p>
          <ul>
            <li>Senhas criptografadas com hash bcrypt</li>
            <li>Autenticação JWT com tokens seguros</li>
            <li>Conexões HTTPS criptografadas</li>
            <li>Backups regulares do banco de dados</li>
            <li>Controle de acesso baseado em roles (ADMIN/USER)</li>
          </ul>

          <h4>4. Compartilhamento de Dados</h4>
          <p>Não compartilhamos, vendemos ou alugamos seus dados pessoais a terceiros, exceto nas seguintes situações:</p>
          <ul>
            <li>Com seu consentimento explícito</li>
            <li>Para cumprimento de obrigações legais</li>
            <li>Para proteção dos direitos e segurança do sistema</li>
          </ul>

          <h4>5. Seus Direitos</h4>
          <p>Você tem o direito de:</p>
          <ul>
            <li>Acessar seus dados pessoais</li>
            <li>Corrigir dados incorretos</li>
            <li>Solicitar a exclusão de seus dados</li>
            <li>Exportar seus dados (perfil e pedidos)</li>
            <li>Revogar consentimento a qualquer momento</li>
          </ul>

          <h4>6. Cookies e Armazenamento Local</h4>
          <p>Utilizamos localStorage para armazenar:</p>
          <ul>
            <li>Token de autenticação (authToken)</li>
            <li>Dados do usuário (user profile)</li>
            <li>Preferências de tema (claro/escuro)</li>
          </ul>
          <p>Estes dados são armazenados apenas em seu dispositivo e não são compartilhados com terceiros.</p>

          <h4>7. LGPD - Lei Geral de Proteção de Dados</h4>
          <p>
            Este sistema está em conformidade com a LGPD (Lei nº 13.709/2018).
            Respeitamos todos os seus direitos como titular de dados pessoais.
          </p>

          <h4>8. Contato</h4>
          <p>Para questões relacionadas à privacidade, entre em contato através da seção "Sobre" no menu.</p>
        </div>
      ),
      isPolicy: true
    },
    // PERGUNTAS FREQUENTES
    {
      id: 1,
      question: "Como faço para criar um novo pedido?",
      answer: "Para criar um novo pedido, acesse o módulo 'Pedidos' no menu lateral, clique no botão 'Novo Pedido' e preencha as informações necessárias, incluindo produtos, quantidade e endereço de entrega."
    },
    {
      id: 2,
      question: "Como gerenciar o estoque de produtos?",
      answer: "No módulo 'Estoque', você pode visualizar todos os produtos, suas quantidades disponíveis e fazer ajustes. Use os botões de adicionar/remover para controlar o estoque de cada item."
    },
    {
      id: 3,
      question: "Como adicionar uma nova loja?",
      answer: "Acesse o módulo 'Lojas', clique em 'Nova Loja' e preencha os dados de endereço. O sistema automaticamente geocodificará o endereço e exibirá a localização no mapa."
    },
    {
      id: 4,
      question: "Como alterar minha senha?",
      answer: "No módulo 'RH', localize seu usuário na lista, clique em editar e você poderá alterar sua senha. Por segurança, será necessário confirmar a senha atual."
    },
    {
      id: 5,
      question: "O que fazer se esquecer minha senha?",
      answer: "Entre em contato com um administrador do sistema para solicitar o reset de senha. Por questões de segurança, não é possível recuperar a senha antiga."
    },
    {
      id: 6,
      question: "Como visualizar relatórios de performance?",
      answer: "Acesse o módulo 'Performance' no menu principal. Lá você encontrará dashboards com métricas de vendas, estoque, pedidos e análises de dados em tempo real."
    },
    {
      id: 7,
      question: "Posso usar o sistema no celular?",
      answer: "Sim! Além da versão web, o Dover ERP possui um aplicativo mobile para Android e iOS. Baixe o app Dover Mobile para ter acesso completo ao sistema em seu smartphone."
    },
    {
      id: 8,
      question: "Como funcionam as permissões de usuário?",
      answer: "O sistema possui dois níveis de acesso: ADMIN (acesso total) e USER (acesso limitado). Administradores podem gerenciar usuários, alterar permissões e acessar todas as funcionalidades."
    }
  ];

  const toggleQuestion = (id) => {
    setOpenQuestion(openQuestion === id ? null : id);
  };

  return (
    <div className="faq-page">
      <div className="faq-header">
        <h1 className="faq-title">❓ FAQ - Central de Ajuda</h1>
      </div>

      <div className="faq-content">
        {/* Accordion com Termos, Privacidade e Perguntas */}
        <div className="questions-section">
          <h2 className="section-title">📜 Termos, Privacidade e Dúvidas</h2>

          <div className="questions-list">
            {faqItems.map((item) => (
              <div
                key={item.id}
                className={`question-card ${openQuestion === item.id ? 'open' : ''} ${item.isPolicy ? 'policy-card-accordion' : ''}`}
              >
                <button
                  className="question-button"
                  onClick={() => toggleQuestion(item.id)}
                >
                  <span className="question-text">{item.question}</span>
                  <span className="question-icon">
                    {openQuestion === item.id ? '▼' : '▶'}
                  </span>
                </button>
                {openQuestion === item.id && (
                  <div className="answer-content">
                    {typeof item.answer === 'string' ? <p>{item.answer}</p> : item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* DISCLAIMER DE ACEITE - DESTAQUE NO FINAL */}
        <div className="disclaimer-card">
          <div className="disclaimer-icon">⚠️</div>
          <h3 className="disclaimer-title">Termo de Aceite</h3>
          <p className="disclaimer-text">
            <strong>Ao utilizar nossa plataforma, você concorda com os Termos de Uso e a Política de Privacidade descritos acima.</strong>
          </p>
          <p className="disclaimer-subtext">
            Caso não concorde com algum dos termos, você não deve utilizar o sistema Dover ERP.
            Para dúvidas ou esclarecimentos, entre em contato com nossa equipe através da seção "Sobre".
          </p>
          <div className="disclaimer-date">
            Última atualização: Novembro de 2025
          </div>
        </div>

        {/* Footer */}
        <div className="footer-card">
          <h3 className="footer-title">💡 Dover ERP</h3>
          <p className="footer-text">
            Sistema de gestão empresarial completo
          </p>
          <p className="footer-version">
            Versão 1.0.0 • Novembro 2025
          </p>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
